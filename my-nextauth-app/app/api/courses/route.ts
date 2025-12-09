import { NextResponse } from 'next/server'
import { getSession } from '@/app/lib/auth'
import pool from '@/app/lib/db'

// GET all courses for the authenticated user
export async function GET() {
  try {
    const session = await getSession()
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    console.log('User ID:', session.user.id) // Debug log

    const result = await pool.query(
      'SELECT * FROM courses WHERE user_id = $1 ORDER BY course_code',
      [session.user.id]
    )
    
    return NextResponse.json(result.rows)
  } catch (error) {
    console.error('Database error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    )
  }
}

// POST new course
export async function POST(request: Request) {
  try {
    const session = await getSession()
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    console.log('Creating course for user:', session.user.id) // Debug log

    const body = await request.json()
    const { course_code, course_name, description, credits, instructor, semester, year, department, max_students } = body

    // Validate required fields
    if (!course_code || !course_name || !credits) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const result = await pool.query(
      `INSERT INTO courses (course_code, course_name, description, credits, instructor, semester, year, department, max_students, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [course_code, course_name, description, credits, instructor, semester, year, department, max_students, session.user.id]
    )

    console.log('Course created:', result.rows[0]) // Debug log

    return NextResponse.json(result.rows[0], { status: 201 })
  } catch (error: any) {
    console.error('Database error:', error)
    
    // Handle unique constraint violation
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'Course code already exists' },
        { status: 409 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to create course' },
      { status: 500 }
    )
  }
}