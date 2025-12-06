'use client'

import { useCurrency } from '@/contexts/currency-context'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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

const currencies = [
  { code: 'USD', name: 'US Dollar', symbol: '$', icon: DollarSign, flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', symbol: '€', icon: Euro, flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', symbol: '£', icon: PoundSterling, flag: '🇬🇧' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', icon: IndianRupee, flag: '🇮🇳' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', icon: DollarSign, flag: '🇨🇦' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', icon: DollarSign, flag: '🇦🇺' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', icon: YenIcon, flag: '🇯🇵' }
]

function CurrencySelectorInner({ className = '' }: { className?: string }) {
  const { currency, setCurrency } = useCurrency()
  const currentCurrency = currencies.find(c => c.code === currency)

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <span className="text-sm text-gray-600">Currency:</span>
      <Select value={currency} onValueChange={setCurrency}>
        <SelectTrigger className="w-28">
          <SelectValue>
            <div className="flex items-center space-x-1">
              <span>{currentCurrency?.flag}</span>
              <span className="font-medium">{currentCurrency?.code}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent side="bottom" align="start" sideOffset={4} className="w-32 z-[60]">
          {currencies.map((curr) => (
            <SelectItem key={curr.code} value={curr.code}>
              <div className="grid grid-cols-3 gap-2 w-full items-center">
                <span className="text-center">{curr.flag}</span>
                <span className="font-medium text-center">{curr.code}</span>
                <span className="text-gray-500 text-center font-mono">{curr.symbol}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export const CurrencySelector = (props: { className?: string }) => {
  return <CurrencySelectorInner {...props} />
}