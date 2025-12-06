import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const clients = await db.client.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        projects: true,
        _count: {
          select: { projects: true, invoices: true }
        }
      }
    })
    return NextResponse.json(clients)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch clients' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('Creating client:', body)
    
    // Validate required fields
    if (!body.name || body.name.trim() === '') {
      return NextResponse.json({ error: 'Client name is required' }, { status: 400 })
    }
    
    // Get or create a user
    let userId = 'temp-user-id'
    try {
      const existingUser = await db.user.findUnique({
        where: { id: 'temp-user-id' }
      })
      
      if (!existingUser) {
        // Try to find any existing user
        const anyUser = await db.user.findFirst()
        if (anyUser) {
          userId = anyUser.id
          console.log('Using existing user:', userId)
        } else {
          // Create new user
          const newUser = await db.user.create({
            data: {
              id: 'temp-user-id',
              email: 'demo@freelancecrm.com',
              name: 'Demo User'
            }
          })
          userId = newUser.id
          console.log('Created new user:', userId)
        }
      } else {
        console.log('Using existing temp user:', userId)
      }
    } catch (userError) {
      console.error('User handling error:', userError)
      return NextResponse.json({ error: 'Failed to handle user: ' + (userError instanceof Error ? userError.message : 'Unknown error') }, { status: 500 })
    }
    
    // Create client
    try {
      const client = await db.client.create({
        data: {
          name: body.name.trim(),
          email: body.email?.trim() || null,
          phone: body.phone?.trim() || null,
          company: body.company?.trim() || null,
          address: body.address?.trim() || null,
          notes: body.notes?.trim() || null,
          userId: userId
        }
      })
      console.log('Client created successfully:', client)
      return NextResponse.json(client, { status: 201 })
    } catch (clientError) {
      console.error('Client creation error:', clientError)
      return NextResponse.json({ error: 'Failed to create client: ' + (clientError instanceof Error ? clientError.message : 'Unknown error') }, { status: 500 })
    }
  } catch (error) {
    console.error('General error:', error)
    return NextResponse.json({ error: 'Failed to create client: ' + (error instanceof Error ? error.message : 'Unknown error') }, { status: 500 })
  }
}