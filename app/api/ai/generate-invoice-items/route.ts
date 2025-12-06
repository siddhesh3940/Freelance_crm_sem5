import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '')

export async function POST(request: NextRequest) {
  try {
    const { clientName, projectName, hourlyRate, projectBudget } = await request.json()

    if (!clientName || !projectName) {
      return NextResponse.json({ error: 'Client name and project name are required' }, { status: 400 })
    }

    const rate = hourlyRate || 50
    const fallbackItems = [
      {
        description: `${projectName} - Development Work`,
        quantity: 20,
        rate: rate
      },
      {
        description: `${projectName} - Testing & QA`,
        quantity: 5,
        rate: rate
      },
      {
        description: `${projectName} - Documentation`,
        quantity: 3,
        rate: rate
      }
    ]

    return NextResponse.json({ items: fallbackItems })


  } catch (error) {
    console.error('Generate invoice items error:', error)
    return NextResponse.json(
      { error: 'Failed to generate invoice items' },
      { status: 500 }
    )
  }
}