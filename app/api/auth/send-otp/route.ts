import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

// In-memory OTP storage (in production, use Redis or database)
const otpStorage = new Map<string, { otp: string; expires: number }>()

export async function POST(request: NextRequest) {
  try {
    const { email, name } = await request.json()

    if (!email || !name) {
      return NextResponse.json({ error: 'Email and name are required' }, { status: 400 })
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expires = Date.now() + 10 * 60 * 1000 // 10 minutes

    // Store OTP
    otpStorage.set(email, { otp, expires })

    // Send OTP email
    const emailContent = `
Dear ${name},

Welcome to Freelance CRM! Please use the following code to verify your email address:

Verification Code: ${otp}

This code will expire in 10 minutes.

If you didn't request this verification, please ignore this email.

Best regards,
The Freelance CRM Team
    `

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Email Verification - Freelance CRM</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .otp-code { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; border: 2px solid #3b82f6; }
            .otp-number { font-size: 32px; font-weight: bold; color: #3b82f6; letter-spacing: 8px; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
            .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">Email Verification</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">Welcome to Freelance CRM</p>
            </div>
            <div class="content">
              <p>Dear ${name},</p>
              
              <p>Thank you for signing up for Freelance CRM! To complete your account setup, please verify your email address using the code below:</p>
              
              <div class="otp-code">
                <p style="margin: 0 0 10px 0; font-weight: bold;">Your Verification Code:</p>
                <div class="otp-number">${otp}</div>
              </div>
              
              <div class="warning">
                <p style="margin: 0;"><strong>Important:</strong> This code will expire in 10 minutes. If you didn't request this verification, please ignore this email.</p>
              </div>
              
              <p>Once verified, you'll have access to all the powerful features of Freelance CRM to manage your freelance business efficiently.</p>
              
              <p>Best regards,<br>
              <strong>The Freelance CRM Team</strong></p>
            </div>
            <div class="footer">
              <p>This email was sent automatically by Freelance CRM</p>
              <p>Professional Business Management System</p>
            </div>
          </div>
        </body>
      </html>
    `

    // Send email using Resend (or your preferred email service)
    if (process.env.RESEND_API_KEY) {
      await resend.emails.send({
        from: 'Freelance CRM <noreply@yourdomain.com>', // Update with your domain
        to: [email],
        subject: 'Verify Your Email - Freelance CRM',
        html: htmlContent,
        text: emailContent,
      })
    } else {
      // For demo purposes, log the OTP to console
      console.log(`OTP for ${email}: ${otp}`)
    }

    return NextResponse.json({ 
      success: true, 
      message: 'OTP sent successfully',
      // In development, include OTP for testing
      ...(process.env.NODE_ENV === 'development' && { otp })
    })

  } catch (error) {
    console.error('Send OTP error:', error)
    return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 })
  }
}

// Helper function to verify OTP
export function verifyOTP(email: string, otp: string): boolean {
  const stored = otpStorage.get(email)
  if (!stored) return false
  
  if (Date.now() > stored.expires) {
    otpStorage.delete(email)
    return false
  }
  
  if (stored.otp === otp) {
    otpStorage.delete(email)
    return true
  }
  
  return false
}
