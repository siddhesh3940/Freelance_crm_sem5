'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useCurrency } from '@/contexts/currency-context'
import { formatDate } from '@/lib/utils'
import { 
  Eye, 
  Send, 
  Download, 
  FileText, 
  Mail, 
  MoreVertical,
  CheckCircle,
  Clock,
  AlertTriangle,
  X,
  FolderOpen
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface Invoice {
  id: string
  number: string
  status: string
  issueDate: string
  dueDate: string
  total: number
  client: {
    name: string
    email?: string
    company?: string
  }
  project?: {
    name: string
  }
}

interface InvoiceListProps {
  invoices: Invoice[]
  isLoading: boolean
}

const statusColors = {
  DRAFT: 'bg-gray-100 text-gray-800 border-gray-200',
  SENT: 'bg-blue-100 text-blue-800 border-blue-200',
  PAID: 'bg-green-100 text-green-800 border-green-200',
  OVERDUE: 'bg-red-100 text-red-800 border-red-200',
  CANCELLED: 'bg-gray-100 text-gray-800 border-gray-200'
}

const statusIcons = {
  DRAFT: FileText,
  SENT: Mail,
  PAID: CheckCircle,
  OVERDUE: AlertTriangle,
  CANCELLED: X
}

export function InvoiceList({ invoices, isLoading }: InvoiceListProps) {
  const { formatAmount } = useCurrency()
  const [loadingActions, setLoadingActions] = useState<{ [key: string]: string }>({})
  
  const downloadInvoice = async (invoiceId: string, invoiceNumber: string) => {
    setLoadingActions(prev => ({ ...prev, [invoiceId]: 'download' }))
    try {
      const response = await fetch(`/api/invoices/${invoiceId}/download`)
      if (!response.ok) throw new Error('Download failed')
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Invoice-${invoiceNumber}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success('Invoice downloaded successfully!')
    } catch (error) {
      console.error('Download error:', error)
      toast.error('Failed to download invoice')
    } finally {
      setLoadingActions(prev => ({ ...prev, [invoiceId]: '' }))
    }
  }

  const generateSamplePDF = async (invoiceId: string, invoiceNumber: string) => {
    setLoadingActions(prev => ({ ...prev, [invoiceId]: 'sample' }))
    try {
      const response = await fetch(`/api/invoices/generate-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId })
      })
      
      if (!response.ok) throw new Error('Sample generation failed')
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Sample-Invoice-${invoiceNumber}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success('Sample PDF generated successfully!')
    } catch (error) {
      console.error('Sample generation error:', error)
      toast.error('Failed to generate sample PDF')
    } finally {
      setLoadingActions(prev => ({ ...prev, [invoiceId]: '' }))
    }
  }

  const sendInvoice = async (invoice: Invoice) => {
    setLoadingActions(prev => ({ ...prev, [invoice.id]: 'send' }))
    try {
      const response = await fetch(`/api/invoices/send-invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          invoiceId: invoice.id,
          clientEmail: invoice.client.email,
          clientName: invoice.client.name,
          invoiceNumber: invoice.number,
          total: invoice.total,
          dueDate: invoice.dueDate
        })
      })
      
      if (response.ok) {
        toast.success(`Invoice sent successfully to ${invoice.client.name}!`)
      } else {
        throw new Error('Send failed')
      }
    } catch (error) {
      console.error('Send error:', error)
      toast.error('Failed to send invoice')
    } finally {
      setLoadingActions(prev => ({ ...prev, [invoice.id]: '' }))
    }
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading invoices...</div>
  }

  if (!invoices.length) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-gray-500">No invoices found. Create your first invoice to get started.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {invoices.map((invoice) => {
        const StatusIcon = statusIcons[invoice.status as keyof typeof statusIcons]
        const isLoading = loadingActions[invoice.id]
        
        return (
          <Card key={invoice.id} className="hover:shadow-lg transition-all duration-200 border-0 bg-gradient-to-r from-white to-blue-50/30">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{invoice.number}</h3>
                      <div className="flex items-center gap-2">
                        <StatusIcon className="w-4 h-4" />
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[invoice.status as keyof typeof statusColors]}`}>
                          {invoice.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="font-medium">{invoice.client.name}</span>
                      {invoice.client.company && (
                        <span className="text-gray-500">• {invoice.client.company}</span>
                      )}
                    </div>
                    {invoice.project && (
                      <div className="text-sm text-blue-600 flex items-center gap-1">
                        <FolderOpen className="w-3 h-3" />
                        {invoice.project.name}
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Issued: {formatDate(invoice.issueDate)}
                      </div>
                      <div className="flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Due: {formatDate(invoice.dueDate)}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="text-right space-y-3">
                  <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {formatAmount(invoice.total)}
                  </div>
                  
                  <div className="flex gap-2">
                    <Link href={`/dashboard/invoices/${invoice.id}`}>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="hover:bg-blue-50 hover:border-blue-300"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </Link>
                    
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => generateSamplePDF(invoice.id, invoice.number)}
                      disabled={isLoading === 'sample'}
                      className="hover:bg-green-50 hover:border-green-300"
                    >
                      {isLoading === 'sample' ? (
                        <div className="w-4 h-4 animate-spin rounded-full border-2 border-green-500 border-t-transparent" />
                      ) : (
                        <FileText className="w-4 h-4" />
                      )}
                    </Button>
                    
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => downloadInvoice(invoice.id, invoice.number)}
                      disabled={isLoading === 'download'}
                      className="hover:bg-purple-50 hover:border-purple-300"
                    >
                      {isLoading === 'download' ? (
                        <div className="w-4 h-4 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                    </Button>
                    
                    <Button 
                      size="sm" 
                      onClick={() => sendInvoice(invoice)}
                      disabled={isLoading === 'send' || !invoice.client.email}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white"
                    >
                      {isLoading === 'send' ? (
                        <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  
                  {!invoice.client.email && (
                    <p className="text-xs text-red-500 mt-1">No email address</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}