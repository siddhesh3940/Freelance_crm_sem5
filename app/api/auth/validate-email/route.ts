import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
    }

    // Check for disposable email domains
    const disposableDomains = [
      '10minutemail.com', 'tempmail.org', 'guerrillamail.com', 
      'mailinator.com', 'temp-mail.org', 'throwaway.email',
      'yopmail.com', 'maildrop.cc', 'getnada.com'
    ]
    
    const domain = email.split('@')[1]?.toLowerCase()
    if (disposableDomains.includes(domain)) {
      return NextResponse.json({ error: 'Disposable email addresses are not allowed' }, { status: 400 })
    }

    // Mock email validation service (in production, use a real service like ZeroBounce, Hunter, etc.)
    // For demo purposes, we'll simulate a validation check
    const isValidEmail = await simulateEmailValidation(email)

    if (!isValidEmail) {
      return NextResponse.json({ error: 'Email address is not valid' }, { status: 400 })
    }

    return NextResponse.json({ valid: true, message: 'Email is valid' })

  } catch (error) {
    console.error('Email validation error:', error)
    return NextResponse.json({ error: 'Email validation failed' }, { status: 500 })
  }
}

// Mock email validation function
async function simulateEmailValidation(email: string): Promise<boolean> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 100))
  
  // For demo purposes, accept most emails except obvious invalid ones
  const invalidPatterns = [
    /test@test\.com$/i,
    /invalid@invalid\.com$/i,
    /fake@fake\.com$/i
  ]
  
  return !invalidPatterns.some(pattern => pattern.test(email))
}
