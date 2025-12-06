'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  FileText, 
  Download, 
  Send, 
  User, 
  CheckCircle, 
  Sparkles,
  Calculator,
  Mail,
  Plus,
  Trash2
} from 'lucide-react'
import { toast } from 'sonner'
import { useCurrency } from '@/contexts/currency-context'

interface Client {
  id: string
  name: string
  email: string
  company?: string
  address?: string
}

interface Project {
  id: string
  name: string
  hourlyRate?: number
  budget?: number
}

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  rate: number
  amount: number
}

export function SmartInvoiceGenerator() {
  const [clients, setClients] = useState<Client[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedClient, setSelectedClient] = useState<string>('')
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([])
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [sending, setSending] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  
  const { formatAmount } = useCurrency()

  useEffect(() => {
    fetchData()
    generateInvoiceNumber()
    setDefaultDueDate()
  }, [])

  useEffect(() => {
    if (selectedClient) {
      fetchClientProjects()
    }
  }, [selectedClient])

  const fetchData = async () => {
    try {
      const [clientsRes, projectsRes] = await Promise.all([
        fetch('/api/clients'),
        fetch('/api/projects')
      ])
      
      if (clientsRes.ok) {
        const clientsData = await clientsRes.json()
        setClients(clientsData)
      }
      
      if (projectsRes.ok) {
        const projectsData = await projectsRes.json()
        setProjects(projectsData)
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoadingData(false)
    }
  }

  const fetchClientProjects = async () => {
    try {
      const response = await fetch(`/api/projects?clientId=${selectedClient}`)
      if (response.ok) {
        const data = await response.json()
        setProjects(data)
      }
    } catch (error) {
      console.error('Failed to fetch client projects:', error)
    }
  }

  const generateInvoiceNumber = () => {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    setInvoiceNumber(`INV-${year}${month}${day}-${random}`)
  }

  const setDefaultDueDate = () => {
    const date = new Date()
    date.setDate(date.getDate() + 30) // 30 days from now
    setDueDate(date.toISOString().split('T')[0])
  }

  const getSelectedClientData = () => {
    return clients.find(client => client.id === selectedClient)
  }

  const getSelectedProjectData = () => {
    return projects.find(project => project.id === selectedProject)
  }

  const generateInvoiceItems = async () => {
    const clientData = getSelectedClientData()
    const projectData = getSelectedProjectData()
    
    if (!clientData || !projectData) {
      toast.error('Please select both client and project')
      return
    }

    setGenerating(true)
    try {
      const response = await fetch('/api/ai/generate-invoice-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: clientData.name,
          projectName: projectData.name,
          hourlyRate: projectData.hourlyRate || 50,
          projectBudget: projectData.budget
        })
      })

      if (!response.ok) throw new Error('Failed to generate items')

      const data = await response.json()
      const items = data.items.map((item: any, index: number) => ({
        id: `item-${index}`,
        description: item.description,
        quantity: item.quantity || 1,
        rate: item.rate || projectData.hourlyRate || 50,
        amount: (item.quantity || 1) * (item.rate || projectData.hourlyRate || 50)
      }))

      setInvoiceItems(items)
      toast.success('Invoice items generated successfully!')
    } catch (error) {
      console.error('Error generating invoice items:', error)
      toast.error('Failed to generate invoice items')
    }
    setGenerating(false)
  }

  const addInvoiceItem = () => {
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      description: '',
      quantity: 1,
      rate: getSelectedProjectData()?.hourlyRate || 50,
      amount: 0
    }
    setInvoiceItems([...invoiceItems, newItem])
  }

  const updateInvoiceItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setInvoiceItems(items => items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value }
        if (field === 'quantity' || field === 'rate') {
          updated.amount = updated.quantity * updated.rate
        }
        return updated
      }
      return item
    }))
  }

  const removeInvoiceItem = (id: string) => {
    setInvoiceItems(items => items.filter(item => item.id !== id))
  }

  const calculateTotal = () => {
    return invoiceItems.reduce((sum, item) => sum + item.amount, 0)
  }

  const downloadPDF = async () => {
    const clientData = getSelectedClientData()
    if (!clientData || invoiceItems.length === 0) {
      toast.error('Please select client and add invoice items')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/invoices/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceNumber,
          client: clientData,
          items: invoiceItems,
          dueDate,
          notes,
          total: calculateTotal()
        })
      })

      if (!response.ok) throw new Error('Failed to generate PDF')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${invoiceNumber}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success('Invoice PDF downloaded successfully!')
    } catch (error) {
      console.error('Error downloading PDF:', error)
      toast.error('Failed to download PDF')
    }
    setLoading(false)
  }

  const sendInvoice = async () => {
    const clientData = getSelectedClientData()
    if (!clientData?.email || invoiceItems.length === 0) {
      toast.error('Please select client with email and add invoice items')
      return
    }

    setSending(true)
    try {
      // First generate the PDF
      const pdfResponse = await fetch('/api/invoices/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceNumber,
          client: clientData,
          items: invoiceItems,
          dueDate,
          notes,
          total: calculateTotal()
        })
      })

      if (!pdfResponse.ok) throw new Error('Failed to generate PDF')

      // Then send the email with PDF attachment
      const emailResponse = await fetch('/api/invoices/send-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientEmail: clientData.email,
          clientName: clientData.name,
          invoiceNumber,
          total: calculateTotal(),
          dueDate
        })
      })

      if (!emailResponse.ok) throw new Error('Failed to send invoice')

      toast.success(`Invoice sent successfully to ${clientData.name}!`)
      
      // Reset form
      setInvoiceItems([])
      setSelectedClient('')
      setSelectedProject('')
      setNotes('')
      generateInvoiceNumber()
      setDefaultDueDate()
    } catch (error) {
      console.error('Error sending invoice:', error)
      toast.error('Failed to send invoice')
    }
    setSending(false)
  }

  if (loadingData) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mx-auto mb-4" />
          <p>Loading invoice generator...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-sm border">
      <CardHeader>
        <CardTitle className="flex items-center text-gray-900">
          <FileText className="w-5 h-5 mr-2 text-green-600" />
          AI Smart Invoice Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        {/* Invoice Details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Invoice Number</label>
            <Input
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="border-gray-200 focus:border-green-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Due Date</label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="border-gray-200 focus:border-green-500"
            />
          </div>
        </div>

        {/* Client Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center">
            <User className="w-4 h-4 mr-2" />
            Select Client
          </label>
          <Select value={selectedClient} onValueChange={setSelectedClient}>
            <SelectTrigger className="w-full border-gray-200 focus:border-green-500">
              <SelectValue placeholder="Choose a client" />
            </SelectTrigger>
            <SelectContent side="bottom">
              {clients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {client.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium">{client.name}</div>
                      <div className="text-xs text-gray-500">{client.email}</div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Project Selection */}
        {selectedClient && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Select Project</label>
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger className="w-full border-gray-200 focus:border-green-500">
                <SelectValue placeholder="Choose a project" />
              </SelectTrigger>
              <SelectContent side="bottom">
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    <div>
                      <div className="font-medium">{project.name}</div>
                      {project.hourlyRate && (
                        <div className="text-xs text-gray-500">
                          Rate: {formatAmount(project.hourlyRate)}/hour
                        </div>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* AI Generate Button */}
        {selectedClient && selectedProject && (
          <Button
            onClick={generateInvoiceItems}
            disabled={generating}
            className="w-full"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            {generating ? 'Generating Items...' : 'AI Generate Invoice Items'}
          </Button>
        )}

        {/* Invoice Items */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Invoice Items</h3>
            <Button onClick={addInvoiceItem} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-1" />
              Add Item
            </Button>
          </div>

          {invoiceItems.map((item) => (
            <div key={item.id} className="grid grid-cols-12 gap-2 items-end p-3 bg-gray-50 rounded-lg">
              <div className="col-span-5">
                <label className="text-xs text-gray-600">Description</label>
                <Input
                  value={item.description}
                  onChange={(e) => updateInvoiceItem(item.id, 'description', e.target.value)}
                  placeholder="Service description"
                  className="text-sm"
                />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-600">Quantity</label>
                <Input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateInvoiceItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                  className="text-sm"
                />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-600">Rate</label>
                <Input
                  type="number"
                  value={item.rate}
                  onChange={(e) => updateInvoiceItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                  className="text-sm"
                />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-600">Amount</label>
                <div className="text-sm font-medium p-2 bg-white rounded border">
                  {formatAmount(item.amount)}
                </div>
              </div>
              <div className="col-span-1">
                <Button
                  onClick={() => removeInvoiceItem(item.id)}
                  size="sm"
                  variant="ghost"
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          {invoiceItems.length > 0 && (
            <div className="flex justify-end">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="text-sm text-gray-600">Total Amount</div>
                <div className="text-2xl font-bold text-green-600">
                  {formatAmount(calculateTotal())}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Notes (Optional)</label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Additional notes or payment terms..."
            rows={3}
            className="border-gray-200 focus:border-green-500"
          />
        </div>

        {/* Action Buttons */}
        {invoiceItems.length > 0 && (
          <div className="flex space-x-4">
            <Button
              onClick={downloadPDF}
              disabled={loading}
              className="flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              {loading ? 'Generating...' : 'Download PDF'}
            </Button>
            <Button
              onClick={sendInvoice}
              disabled={sending || !selectedClient}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              <Send className="w-4 h-4 mr-2" />
              {sending ? 'Sending...' : 'Send Invoice'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}