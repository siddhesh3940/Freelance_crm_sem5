import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    // Create demo user
    const user = await db.user.upsert({
      where: { email: 'demo@freelancecrm.com' },
      update: {},
      create: {
        email: 'demo@freelancecrm.com',
        name: 'Demo User'
      }
    })

    // Create clients
    const client1 = await db.client.create({
      data: {
        name: 'Acme Corporation',
        email: 'contact@acme.com',
        phone: '+1-555-0123',
        company: 'Acme Corp',
        address: '123 Business St, NY 10001',
        notes: 'Large enterprise client',
        status: 'ACTIVE',
        userId: user.id
      }
    })

    const client2 = await db.client.create({
      data: {
        name: 'Tech Startup Inc',
        email: 'hello@techstartup.io',
        phone: '+1-555-0456',
        company: 'Tech Startup Inc',
        address: '456 Innovation Ave, SF 94105',
        notes: 'Fast-growing startup',
        status: 'ACTIVE',
        userId: user.id
      }
    })

    // Create project
    const project1 = await db.project.create({
      data: {
        name: 'Website Redesign',
        description: 'Complete overhaul of company website',
        status: 'ACTIVE',
        startDate: new Date('2024-01-15'),
        endDate: new Date('2024-03-15'),
        budget: 15000,
        hourlyRate: 75,
        userId: user.id,
        clientId: client1.id
      }
    })

    // Create task
    await db.task.create({
      data: {
        title: 'Design Homepage Mockup',
        description: 'Create wireframes and visual design',
        status: 'COMPLETED',
        priority: 'HIGH',
        dueDate: new Date('2024-02-15'),
        estimatedHours: 8,
        actualHours: 6,
        userId: user.id,
        projectId: project1.id
      }
    })

    // Create invoice
    const invoice1 = await db.invoice.create({
      data: {
        number: 'INV-001',
        status: 'PAID',
        issueDate: new Date('2024-01-01'),
        dueDate: new Date('2024-01-31'),
        subtotal: 4500,
        tax: 0,
        total: 4500,
        notes: 'Design phase completed',
        paidAt: new Date('2024-01-25'),
        userId: user.id,
        clientId: client1.id,
        projectId: project1.id
      }
    })

    await db.invoiceItem.create({
      data: {
        description: 'UI/UX Design - Homepage',
        quantity: 60,
        rate: 75,
        amount: 4500,
        invoiceId: invoice1.id
      }
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Sample data created successfully'
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to seed database' 
    }, { status: 500 })
  }
}