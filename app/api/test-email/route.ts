import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()
    
    console.log('Testing email to:', email)
    
    const result = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: [email],
      subject: 'Test Email from Freelance CRM',
      html: '<h1>Test Email</h1><p>Email is working!</p>',
      text: 'Test email - if you received this, email is working!'
    })

    console.log('Result:', result)

    return NextResponse.json({
      success: !result.error,
      data: result.data,
      error: result.error
    })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}