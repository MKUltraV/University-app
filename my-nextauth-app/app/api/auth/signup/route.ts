import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import pool from '@/app/lib/db'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, password } = body

    console.log("=== Sign Up Attempt ===")
    console.log("Email:", email)

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    )

    if (existingUser.rows.length > 0) {
      console.log("❌ User already exists")
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const result = await pool.query(
      'INSERT INTO users (name, email, password, provider) VALUES ($1, $2, $3, $4) RETURNING id, name, email',
      [name || email.split('@')[0], email, hashedPassword, 'credentials']
    )

    console.log("✓ User created with ID:", result.rows[0].id)

    return NextResponse.json(
      { 
        message: 'User created successfully',
        user: result.rows[0]
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('❌ Sign up error:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}