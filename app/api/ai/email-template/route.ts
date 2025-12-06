import { NextRequest, NextResponse } from 'next/server'
import { generateAIResponse } from '@/lib/gemini'

export async function POST(request: NextRequest) {
  try {
    const { type, clientName, clientCompany, context } = await request.json()
    
    console.log('Email template request:', { type, clientName, context })

    if (!context || !context.trim()) {
      return NextResponse.json({ content: 'Please provide context for the email.' })
    }

    const clientInfo = clientCompany ? `${clientName} from ${clientCompany}` : clientName
    
    const prompts = {
      followup: `Write a professional follow-up email to ${clientInfo} about: ${context}. Keep it concise and professional.`,
      invoice: `Write a professional email to ${clientInfo} sending an invoice for: ${context}. Include a polite request for payment.`,
      project: `Write a professional project update email to ${clientInfo} about: ${context}. Include next steps.`,
      meeting: `Write a professional meeting request email to ${clientInfo} about: ${context}. Suggest a few time options.`,
      proposal: `Write a professional project proposal email to ${clientInfo} about: ${context}. Include scope and next steps.`,
      'thank-you': `Write a professional thank you email to ${clientInfo} about: ${context}. Express gratitude and maintain relationship.`
    }

    const prompt = prompts[type as keyof typeof prompts] || prompts.followup
    console.log('Using prompt:', prompt)
    
    const emailContent = await generateAIResponse(prompt)
    console.log('Generated content:', emailContent)
    
    // Generate subject line
    const subjectPrompts = {
      followup: `Follow-up: ${context.split(' ').slice(0, 5).join(' ')}`,
      invoice: `Invoice - ${clientName}`,
      project: `Project Update: ${context.split(' ').slice(0, 4).join(' ')}`,
      meeting: `Meeting Request - ${context.split(' ').slice(0, 4).join(' ')}`,
      proposal: `Proposal: ${context.split(' ').slice(0, 4).join(' ')}`,
      'thank-you': `Thank You - ${clientName}`
    }
    
    const subject = subjectPrompts[type as keyof typeof subjectPrompts] || `Re: ${clientName}`

    return NextResponse.json({ 
      content: emailContent,
      subject: subject
    })
  } catch (error) {
    console.error('Email template generation error:', error)
    return NextResponse.json({ 
      content: 'Error generating email template: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 })
  }
}