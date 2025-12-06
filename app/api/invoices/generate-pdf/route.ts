import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import jsPDF from 'jspdf'

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    
    // Handle both invoice ID lookup and direct invoice data
    let invoice
    if (data.invoiceId) {
      invoice = await db.invoice.findUnique({
        where: { id: data.invoiceId },
        include: {
          client: true,
          project: true,
          items: true
        }
      })
      if (!invoice) {
        return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
      }
    } else {
      // Direct invoice data from smart generator
      invoice = {
        number: data.invoiceNumber || 'DRAFT',
        issueDate: new Date().toISOString(),
        dueDate: data.dueDate || new Date().toISOString(),
        client: data.client,
        items: data.items || [],
        subtotal: data.total || 0,
        tax: 0,
        total: data.total || 0,
        notes: data.notes || ''
      }
    }

    // Create PDF with enhanced styling
    const pdf = new jsPDF()
    
    // Header with gradient-like effect (simulated with rectangles)
    pdf.setFillColor(59, 130, 246) // Blue color
    pdf.rect(0, 0, 210, 40, 'F')
    
    pdf.setTextColor(255, 255, 255) // White text
    pdf.setFontSize(28)
    pdf.setFont('helvetica', 'bold')
    pdf.text('INVOICE', 20, 25)
    
    // Company info
    pdf.setFontSize(10)
    pdf.text('Freelance CRM', 20, 35)
    pdf.text('Professional Business Management', 20, 40)
    
    // Reset text color
    pdf.setTextColor(0, 0, 0)
    
    // Invoice details box
    pdf.setFillColor(248, 250, 252) // Light gray
    pdf.rect(120, 50, 80, 40, 'F')
    pdf.setDrawColor(203, 213, 225) // Border color
    pdf.rect(120, 50, 80, 40, 'S')
    
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Invoice Details', 125, 60)
    
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    pdf.text(`Invoice #: ${invoice.number}`, 125, 68)
    pdf.text(`Date: ${new Date(invoice.issueDate).toLocaleDateString()}`, 125, 74)
    pdf.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 125, 80)
    
    // Bill To section
    pdf.setFontSize(14)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Bill To:', 20, 60)
    
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(12)
    pdf.text(invoice.client.name, 20, 70)
    if (invoice.client.company) {
      pdf.text(invoice.client.company, 20, 78)
    }
    if (invoice.client.address) {
      pdf.text(invoice.client.address, 20, 86)
    }
    if (invoice.client.email) {
      pdf.text(invoice.client.email, 20, 94)
    }

    // Project Info
    if (invoice.project?.name) {
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'bold')
      pdf.text(`Project: ${invoice.project.name}`, 20, 110)
    }

    // Items Table Header
    let yPos = 130
    pdf.setFillColor(59, 130, 246) // Blue header
    pdf.rect(20, yPos - 8, 170, 8, 'F')
    
    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Description', 22, yPos - 2)
    pdf.text('Qty', 120, yPos - 2)
    pdf.text('Rate', 140, yPos - 2)
    pdf.text('Amount', 170, yPos - 2)
    
    pdf.setTextColor(0, 0, 0)
    yPos += 5

    // Items
    invoice.items.forEach((item, index) => {
      // Alternate row colors
      if (index % 2 === 0) {
        pdf.setFillColor(248, 250, 252)
        pdf.rect(20, yPos - 6, 170, 6, 'F')
      }
      
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(9)
      pdf.text(item.description, 22, yPos)
      pdf.text(item.quantity.toString(), 120, yPos)
      pdf.text(`$${item.rate.toFixed(2)}`, 140, yPos)
      pdf.text(`$${item.amount.toFixed(2)}`, 170, yPos)
      yPos += 8
    })

    // Totals section
    yPos += 10
    pdf.setDrawColor(203, 213, 225)
    pdf.line(120, yPos, 190, yPos)
    yPos += 8
    
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.text('Subtotal:', 140, yPos)
    pdf.text(`$${invoice.subtotal.toFixed(2)}`, 170, yPos)
    yPos += 6
    
    if (invoice.tax > 0) {
      pdf.text('Tax:', 140, yPos)
      pdf.text(`$${invoice.tax.toFixed(2)}`, 170, yPos)
      yPos += 6
    }
    
    // Total with emphasis
    pdf.setFillColor(34, 197, 94) // Green
    pdf.rect(120, yPos - 4, 70, 8, 'F')
    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Total:', 125, yPos + 1)
    pdf.text(`$${invoice.total.toFixed(2)}`, 170, yPos + 1)
    
    pdf.setTextColor(0, 0, 0)

    // Notes section
    if (invoice.notes) {
      yPos += 20
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'bold')
      pdf.text('Notes:', 20, yPos)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(10)
      pdf.text(invoice.notes, 20, yPos + 8)
    }

    // Footer
    pdf.setFontSize(8)
    pdf.setTextColor(107, 114, 128) // Gray
    pdf.text('Thank you for your business!', 20, 280)
    pdf.text('Generated by Freelance CRM', 20, 285)

    // Generate PDF buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'))

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Sample-Invoice-${invoice.number}.pdf"`
      }
    })

  } catch (error) {
    console.error('PDF generation error:', error)
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 })
  }
}