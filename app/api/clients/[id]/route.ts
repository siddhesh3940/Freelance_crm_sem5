import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const client = await db.client.findUnique({
      where: { id: params.id },
      include: {
        projects: true,
        invoices: true,
        communications: true
      }
    })
    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }
    return NextResponse.json(client)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch client' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const client = await db.client.update({
      where: { id: params.id },
      data: body
    })
    return NextResponse.json(client)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update client' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Check if client has associated projects or invoices
    const client = await db.client.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: { projects: true, invoices: true }
        }
      }
    })
    
    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }
    
    if (client._count.projects > 0 || client._count.invoices > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete client with associated projects or invoices. Please delete them first.' 
      }, { status: 400 })
    }
    
    await db.client.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({ message: 'Client deleted successfully' })
  } catch (error) {
    console.error('Client deletion error:', error)
    return NextResponse.json({ error: 'Failed to delete client: ' + (error instanceof Error ? error.message : 'Unknown error') }, { status: 500 })
  }
}