'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { DollarSign, Euro, PoundSterling, IndianRupee } from 'lucide-react'

// Custom Yen icon component
const YenIcon = ({ className, ...props }: any) => (
  <svg className={className} {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 6l6 6 6-6" />
    <path d="M12 12v9" />
    <path d="M9 15h6" />
    <path d="M9 18h6" />
  </svg>
)

interface CurrencyRates {
  USD: number
  EUR: number
  GBP: number
  INR: number
  CAD: number
  AUD: number
  JPY: number
}

interface CurrencyContextType {
  currency: string
  setCurrency: (currency: string) => void
  rates: CurrencyRates | null
  convertAmount: (amount: number, fromCurrency?: string) => number
  formatAmount: (amount: number, fromCurrency?: string) => string
  getCurrencyIcon: () => React.ComponentType<any>
  getCurrencySymbol: () => string
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined)

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState('USD')
  const [rates, setRates] = useState<CurrencyRates | null>(null)

  useEffect(() => {
    fetch('/api/currency')
      .then(res => res.json())
      .then(data => setRates(data.rates))
      .catch(console.error)
  }, [])

  const convertAmount = (amount: number, fromCurrency = 'USD'): number => {
    if (!rates || fromCurrency === currency) return amount
    
    // Convert to USD first if not already USD
    let usdAmount = amount
    if (fromCurrency !== 'USD') {
      usdAmount = amount / (rates[fromCurrency as keyof CurrencyRates] || 1)
    }
    
    // Convert from USD to target currency
    if (currency === 'USD') {
      return usdAmount
    } else {
      return usdAmount * (rates[currency as keyof CurrencyRates] || 1)
    }
  }

  const formatAmount = (amount: number, fromCurrency = 'USD'): string => {
    const converted = convertAmount(amount, fromCurrency)
    const formatters = {
      USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
      EUR: new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }),
      GBP: new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }),
      INR: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }),
      CAD: new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }),
      AUD: new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }),
      JPY: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'JPY' })
    }
    return formatters[currency as keyof typeof formatters]?.format(converted) || `${converted}`
  }

  const getCurrencyIcon = () => {
    const icons = {
      USD: DollarSign,
      EUR: Euro,
      GBP: PoundSterling,
      INR: IndianRupee,
      CAD: DollarSign,
      AUD: DollarSign,
      JPY: YenIcon
    }
    return icons[currency as keyof typeof icons] || DollarSign
  }

  const getCurrencySymbol = () => {
    const symbols = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      INR: '₹',
      CAD: 'C$',
      AUD: 'A$',
      JPY: '¥'
    }
    return symbols[currency as keyof typeof symbols] || '$'
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, rates, convertAmount, formatAmount, getCurrencyIcon, getCurrencySymbol }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const context = useContext(CurrencyContext)
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider')
  }
  return context
}