import NextAuth, { AuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import pool from "@/app/lib/db"

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log("=== Credentials Login Attempt ===")
        
        if (!credentials?.email || !credentials?.password) {
          console.log("❌ Missing email or password")
          throw new Error("Email and password are required")
        }

        try {
          // Find user in database
          const result = await pool.query(
            'SELECT * FROM users WHERE email = $1 AND provider = $2',
            [credentials.email, 'credentials']
          )

          const user = result.rows[0]

          if (!user) {
            console.log("❌ User not found")
            throw new Error("Invalid email or password")
          }

          if (!user.password) {
            console.log("❌ No password set for this user")
            throw new Error("Invalid email or password")
          }

          // Verify password
          const isValidPassword = await bcrypt.compare(credentials.password, user.password)

          if (!isValidPassword) {
            console.log("❌ Invalid password")
            throw new Error("Invalid email or password")
          }

          console.log("✓ Login successful for:", user.email)
          
          return {
            id: user.id.toString(),
            email: user.email,
            name: user.name,
            image: user.image,
          }
        } catch (error) {
          console.error("Authorization error:", error)
          throw error
        }
      }
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      console.log("=== SignIn Callback ===")
      console.log("Provider:", account?.provider)
      console.log("User email:", user.email)
      
      // Only process Google sign-ins (credentials are handled in authorize)
      if (account?.provider === "google") {
        try {
          const checkUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [user.email]
          )

          if (checkUser.rows.length === 0) {
            console.log("Creating new Google user in database...")
            const result = await pool.query(
              'INSERT INTO users (name, email, image, provider) VALUES ($1, $2, $3, $4) RETURNING id',
              [user.name || 'User', user.email, user.image || '', 'google']
            )
            console.log("✓ User created with ID:", result.rows[0].id)
          } else {
            console.log("✓ Google user already exists with ID:", checkUser.rows[0].id)
          }
        } catch (error) {
          console.error("❌ Database error in signIn callback:", error)
          return true
        }
      }
      return true
    },
    async session({ session, token }) {
      if (session.user) {
        try {
          const result = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [session.user.email]
          )
          if (result.rows.length > 0) {
            session.user.id = result.rows[0].id.toString()
          } else {
            session.user.id = token.sub as string
          }
        } catch (error) {
          console.error("❌ Database error in session callback:", error)
          session.user.id = token.sub as string
        }
      }
      return session
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id
      }
      return token
    },
  },
  session: {
    strategy: "jwt",
  },
  debug: true,
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }