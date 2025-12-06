import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

// Validate API key exists
if (!process.env.RESEND_API_KEY) {
  console.error('RESEND_API_KEY not found in environment variables')
}

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { to, subject, content, clientName } = await request.json()

    if (!to || !subject || !content) {
      return NextResponse.json(
        { error: 'Missing required fields: to, subject, content' },
        { status: 400 }
      )
    }

    console.log('Sending email to:', to)
    
    // Create HTML email content
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${subject}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
            .signature { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2 style="margin: 0;">Freelance CRM</h2>
              <p style="margin: 5px 0 0 0; opacity: 0.9;">Professional Business Communication</p>
            </div>
            <div class="content">
              <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.6;">
                ${content.replace(/\n/g, '<br>')}
              </div>
              <div class="signature">
                <p><strong>Best regards,</strong><br>
                Your Freelance Team</p>
                <p style="font-size: 12px; color: #666;">
                  This email was sent via Freelance CRM - AI-Powered Business Management
                </p>
              </div>
            </div>
            <div class="footer">
              <p>Sent with ❤️ from Freelance CRM</p>
            </div>
          </div>
        </body>
      </html>
    `
    
    const result = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: [to],
      subject: subject,
      html: htmlContent,
      text: content,
    })

    if (result.error) {
      console.error('Resend error:', result.error)
      throw new Error(result.error.message)
    }

    return NextResponse.json({ 
      success: true, 
      messageId: result.data?.id,
      message: 'Email sent successfully'
    })


  } catch (error) {
    console.error('Send email error:', error)
    
    // Handle specific Resend errors
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'Invalid API key. Please check your Resend configuration.' },
          { status: 401 }
        )
      }
      if (error.message.includes('rate limit')) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again later.' },
          { status: 429 }
        )
      }
    }
    
    return NextResponse.json(
      { error: 'Failed to send email: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    )
  }
}