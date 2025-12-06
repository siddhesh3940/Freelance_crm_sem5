import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD')
    const data = await response.json()
    
    return NextResponse.json({
      rates: {
        USD: 1,
        EUR: data.rates.EUR || 0.85,
        GBP: data.rates.GBP || 0.73,
        INR: data.rates.INR || 83.12,
        CAD: data.rates.CAD || 1.35,
        AUD: data.rates.AUD || 1.52,
        JPY: data.rates.JPY || 149.50
      },
      lastUpdated: data.date
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch rates' }, { status: 500 })
  }
}