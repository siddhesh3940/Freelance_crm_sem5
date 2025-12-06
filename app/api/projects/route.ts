import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const projects = await db.project.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        client: true,
        tasks: true,
        _count: { select: { tasks: true } }
      }
    })
    return NextResponse.json(projects)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('Creating project:', body)
    
    // Validate required fields
    if (!body.name || body.name.trim() === '') {
      return NextResponse.json({ error: 'Project name is required' }, { status: 400 })
    }
    
    if (!body.clientId || body.clientId.trim() === '') {
      return NextResponse.json({ error: 'Client is required' }, { status: 400 })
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
    
    // Create project
    try {
      const project = await db.project.create({
        data: {
          name: body.name.trim(),
          description: body.description?.trim() || null,
          clientId: body.clientId,
          startDate: body.startDate ? new Date(body.startDate) : null,
          endDate: body.endDate ? new Date(body.endDate) : null,
          budget: body.budget ? parseFloat(body.budget) : null,
          hourlyRate: body.hourlyRate ? parseFloat(body.hourlyRate) : null,
          userId: userId
        },
        include: { client: true }
      })
      console.log('Project created successfully:', project)
      return NextResponse.json(project, { status: 201 })
    } catch (projectError) {
      console.error('Project creation error:', projectError)
      return NextResponse.json({ error: 'Failed to create project: ' + (projectError instanceof Error ? projectError.message : 'Unknown error') }, { status: 500 })
    }
  } catch (error) {
    console.error('General error:', error)
    return NextResponse.json({ error: 'Failed to create project: ' + (error instanceof Error ? error.message : 'Unknown error') }, { status: 500 })
  }
}