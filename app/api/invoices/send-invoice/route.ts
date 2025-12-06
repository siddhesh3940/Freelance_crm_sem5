import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { clientEmail, clientName, invoiceNumber, total, dueDate } = await request.json()

    if (!clientEmail || !clientName || !invoiceNumber) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const emailContent = `
Dear ${clientName},

I hope this email finds you well. Please find attached your invoice for the services provided.

Invoice Details:
• Invoice Number: ${invoiceNumber}
• Total Amount: $${total.toFixed(2)}
• Due Date: ${new Date(dueDate).toLocaleDateString()}

Payment Instructions:
Please remit payment by the due date specified above. If you have any questions about this invoice or need to discuss payment arrangements, please don't hesitate to contact me.

Thank you for your business and continued partnership.

Best regards,
Your Freelance Team

---
This invoice was generated automatically by Freelance CRM.
    `

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Invoice ${invoiceNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #22c55e, #16a34a); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .invoice-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
            .amount { font-size: 24px; font-weight: bold; color: #22c55e; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">Invoice Ready</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">Thank you for your business</p>
            </div>
            <div class="content">
              <p>Dear ${clientName},</p>
              
              <p>I hope this email finds you well. Please find your invoice details below for the services provided.</p>
              
              <div class="invoice-details">
                <h3 style="margin-top: 0; color: #22c55e;">Invoice Details</h3>
                <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>
                <p><strong>Total Amount:</strong> <span class="amount">$${total.toFixed(2)}</span></p>
                <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
              </div>
              
              <h4>Payment Instructions:</h4>
              <p>Please remit payment by the due date specified above. If you have any questions about this invoice or need to discuss payment arrangements, please don't hesitate to contact me.</p>
              
              <p>Thank you for your business and continued partnership.</p>
              
              <p><strong>Best regards,</strong><br>
              Your Freelance Team</p>
            </div>
            <div class="footer">
              <p>This invoice was generated automatically by Freelance CRM</p>
              <p>Professional Business Management System</p>
            </div>
          </div>
        </body>
      </html>
    `

    const result = await resend.emails.send({
      from: 'Freelance CRM <invoices@yourdomain.com>', // Update with your domain
      to: [clientEmail],
      subject: `Invoice ${invoiceNumber} - $${total.toFixed(2)}`,
      html: htmlContent,
      text: emailContent,
    })

    return NextResponse.json({ 
      success: true, 
      messageId: result.data?.id,
      message: 'Invoice sent successfully' 
    })
  } catch (error) {
    console.error('Send invoice error:', error)
    return NextResponse.json(
      { error: 'Failed to send invoice' },
      { status: 500 }
    )
  }
}