"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading...
      </div>
    );
  }

  if (session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-2xl mb-4">Welcome, {session.user?.name}!</h1>
        {session.user?.image && (
          <img
            src={session.user.image}
            alt="Profile"
            className="w-20 h-20 rounded-full mb-4"
          />
        )}
        <p className="mb-4">Email: {session.user?.email}</p>

        <div className="flex gap-4 mb-4">
          <Link
            href="/courses"
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
          >
            View Courses
          </Link>
          <button
            onClick={() => signOut()}
            className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <h1 className="text-4xl font-bold mb-4">Course Management System</h1>
      <p className="text-gray-600 mb-8 text-center max-w-md">
        Manage your university courses with ease. Sign in or create an account
        to get started.
      </p>

      <div className="flex gap-4">
        <Link
          href="/auth/signin"
          className="bg-blue-500 text-white px-8 py-3 rounded-lg hover:bg-blue-600 font-medium"
        >
          Sign In
        </Link>
        <Link
          href="/auth/signup"
          className="bg-green-500 text-white px-8 py-3 rounded-lg hover:bg-green-600 font-medium"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
}
