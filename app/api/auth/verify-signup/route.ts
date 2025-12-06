import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { verifyOTP } from './send-otp'

export async function POST(request: NextRequest) {
  try {
    const { name, email, company, password, otp } = await request.json()

    if (!name || !email || !password || !otp) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    // Verify OTP
    if (!verifyOTP(email, otp)) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const user = await db.user.create({
      data: {
        name,
        email,
        company: company || null,
        password: hashedPassword,
        emailVerified: new Date()
      }
    })

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      message: 'Account created successfully',
      user: userWithoutPassword
    })

  } catch (error) {
    console.error('Signup verification error:', error)
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}
