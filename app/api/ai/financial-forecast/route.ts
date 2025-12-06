import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateAIResponse } from '@/lib/gemini'

export async function POST(request: NextRequest) {
  try {
    const { timeframe } = await request.json()

    const invoices = await db.invoice.findMany({
      where: { status: 'PAID' },
      orderBy: { createdAt: 'desc' },
      take: 12
    })

    const projects = await db.project.findMany({
      where: { status: 'ACTIVE' },
      include: { client: true }
    })

    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0)
    const avgMonthlyRevenue = totalRevenue / Math.max(invoices.length, 1)
    const activeProjects = projects.length

    const prompt = `Based on this financial data, provide a ${timeframe} forecast:
- Total revenue: $${totalRevenue}
- Average monthly revenue: $${avgMonthlyRevenue}
- Active projects: ${activeProjects}
- Recent invoices: ${invoices.length}

Provide realistic revenue predictions, cash flow insights, and business recommendations in 3-4 sentences.`

    const forecast = await generateAIResponse(prompt)

    // Generate forecast data for charts
    const months = []
    const currentDate = new Date()
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    
    let forecastMonths = 3
    if (timeframe === '1month') forecastMonths = 1
    else if (timeframe === '6months') forecastMonths = 6
    else if (timeframe === '1year') forecastMonths = 12

    for (let i = 1; i <= forecastMonths; i++) {
      const futureDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1)
      const monthName = monthNames[futureDate.getMonth()]
      const year = futureDate.getFullYear()
      
      // Generate realistic revenue based on current data with some growth
      const baseRevenue = avgMonthlyRevenue || 5000
      const growthFactor = 1 + (i * 0.05) // 5% growth per month
      const randomVariation = 0.8 + Math.random() * 0.4 // ±20% variation
      const projectedRevenue = Math.round(baseRevenue * growthFactor * randomVariation)
      
      months.push({
        name: `${monthName} ${year}`,
        revenue: projectedRevenue
      })
    }

    const maxRevenue = Math.max(...months.map(m => m.revenue))

    return NextResponse.json({ 
      forecast,
      data: {
        months,
        maxRevenue,
        totalProjected: months.reduce((sum, m) => sum + m.revenue, 0)
      }
    })
  } catch (error) {
    return NextResponse.json({ forecast: 'Error generating forecast' }, { status: 200 })
  }
}