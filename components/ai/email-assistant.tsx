'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, Copy, Send, Mail, User, CheckCircle, FileText, Edit } from 'lucide-react'
import { toast } from 'sonner'

interface Client {
  id: string
  name: string
  email: string
  company?: string
}

interface EmailAssistantProps {
  clientName?: string
}

export function EmailAssistant({ clientName = 'Client' }: EmailAssistantProps) {
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<string>('')
  const [emailType, setEmailType] = useState('followup')
  const [context, setContext] = useState('')
  const [generatedEmail, setGeneratedEmail] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [loadingClients, setLoadingClients] = useState(true)
  const emailSectionRef = useRef<HTMLDivElement>(null)
  const clientSectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients')
      if (response.ok) {
        const data = await response.json()
        setClients(data)
      }
    } catch (error) {
      console.error('Failed to fetch clients:', error)
    } finally {
      setLoadingClients(false)
    }
  }

  const getSelectedClientData = () => {
    return clients.find(client => client.id === selectedClient)
  }

  const generateEmail = async () => {
    if (!context.trim()) {
      toast.error('Please provide some context first.')
      return
    }
    
    setLoading(true)
    const clientData = getSelectedClientData()
    
    try {
      const response = await fetch('/api/ai/email-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type: emailType, 
          clientName: clientData?.name || 'Client',
          clientCompany: clientData?.company,
          context 
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      setGeneratedEmail(data.content || 'No content generated')
      setEmailSubject(data.subject || `${emailType.charAt(0).toUpperCase() + emailType.slice(1)} - ${clientData?.name || 'Client'}`)
      toast.success('Email generated successfully!')
      
      // Auto-scroll to generated email section
      setTimeout(() => {
        emailSectionRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        })
      }, 100)
    } catch (error) {
      console.error('Email generation error:', error)
      toast.error('Error generating email. Please try again.')
    }
    setLoading(false)
  }

  const sendEmail = async () => {
    const clientData = getSelectedClientData()
    if (!clientData?.email) {
      toast.error('Please select a client with an email address.')
      return
    }

    if (!generatedEmail.trim()) {
      toast.error('Please generate an email first.')
      return
    }

    setSending(true)
    try {
      const response = await fetch('/api/ai/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: clientData.email,
          subject: emailSubject,
          content: generatedEmail,
          clientName: clientData.name
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send email')
      }

      toast.success(`Email sent successfully to ${clientData.name}!`)
      
      // Reset form
      setGeneratedEmail('')
      setEmailSubject('')
      setContext('')
    } catch (error) {
      console.error('Email sending error:', error)
      toast.error('Failed to send email. Please try again.')
    }
    setSending(false)
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedEmail)
    toast.success('Email copied to clipboard!')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">AI Email Assistant</h2>
            <p className="text-gray-600">Generate professional emails with AI</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Panel - Configuration */}
        <Card className="shadow-lg border-0 bg-white">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b">
            <CardTitle className="flex items-center text-lg">
              <User className="w-5 h-5 mr-2 text-blue-600" />
              Email Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* Client Selection */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center">
                <User className="w-4 h-4 mr-2 text-blue-500" />
                Select Client
              </label>
              <Select value={selectedClient} onValueChange={(value) => {
                setSelectedClient(value)
                setTimeout(() => {
                  clientSectionRef.current?.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                  })
                }, 100)
              }}>
                <SelectTrigger className="w-full h-12 border-2 border-gray-200 focus:border-blue-500 transition-colors">
                  <SelectValue placeholder={loadingClients ? "Loading clients..." : "Choose a client"} />
                </SelectTrigger>
                <SelectContent side="bottom">
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      <div className="flex items-center space-x-3 py-2">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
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
              
              {selectedClient && (
                <div ref={clientSectionRef} className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <div>
                      <div className="font-medium text-green-900">
                        Selected: {getSelectedClientData()?.name}
                      </div>
                      <div className="text-sm text-green-700">
                        Email: {getSelectedClientData()?.email}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Email Type */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center">
                <FileText className="w-4 h-4 mr-2 text-purple-500" />
                Email Type
              </label>
              <Select value={emailType} onValueChange={setEmailType}>
                <SelectTrigger className="w-full h-12 border-2 border-gray-200 focus:border-purple-500 transition-colors">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="bottom">
                  <SelectItem value="followup">📧 Follow-up Email</SelectItem>
                  <SelectItem value="invoice">💰 Invoice Email</SelectItem>
                  <SelectItem value="project">📋 Project Update</SelectItem>
                  <SelectItem value="meeting">🤝 Meeting Request</SelectItem>
                  <SelectItem value="proposal">📄 Project Proposal</SelectItem>
                  <SelectItem value="thank-you">🙏 Thank You Email</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Context */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 flex items-center">
                <Edit className="w-4 h-4 mr-2 text-orange-500" />
                Context & Details
              </label>
              <Textarea
                placeholder="Describe the context, project details, or specific information to include..."
                value={context}
                onChange={(e) => setContext(e.target.value)}
                rows={5}
                className="border-2 border-gray-200 focus:border-orange-500 transition-colors resize-none"
              />
            </div>

            {/* Generate Button */}
            <Button 
              onClick={generateEmail} 
              disabled={loading || !context || !selectedClient}
              className="w-full h-12 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              {loading ? 'Generating...' : 'Generate Email'}
            </Button>
          </CardContent>
        </Card>

        {/* Right Panel - Generated Email */}
        <Card className="shadow-lg border-0 bg-white">
          <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 border-b">
            <CardTitle className="flex items-center text-lg">
              <Send className="w-5 h-5 mr-2 text-green-600" />
              Generated Email
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {generatedEmail ? (
              <div ref={emailSectionRef} className="space-y-6">
                {/* Subject Line */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-gray-700 flex items-center">
                    <Mail className="w-4 h-4 mr-2 text-blue-500" />
                    Subject Line
                  </label>
                  <Input
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="border-2 border-gray-200 focus:border-blue-500 transition-colors h-12 text-lg"
                    placeholder="Enter email subject..."
                  />
                </div>

                {/* Email Content */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-gray-700 flex items-center">
                    <FileText className="w-4 h-4 mr-2 text-purple-500" />
                    Email Content
                  </label>
                  <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50 min-h-[300px]">
                    <Textarea
                      value={generatedEmail}
                      onChange={(e) => setGeneratedEmail(e.target.value)}
                      rows={12}
                      className="border-0 bg-transparent focus:ring-0 resize-none text-sm leading-relaxed"
                      placeholder="Generated email content will appear here..."
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <Button 
                    variant="outline" 
                    onClick={copyToClipboard}
                    className="flex-1 h-12 border-2 border-gray-300 hover:border-gray-400"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy to Clipboard
                  </Button>
                  <Button 
                    onClick={sendEmail}
                    disabled={sending || !selectedClient}
                    className="flex-1 h-12 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {sending ? 'Sending...' : `Send to ${getSelectedClientData()?.name || 'Client'}`}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Email Generated</h3>
                <p className="text-gray-500">Fill in the details on the left and click "Generate Email" to create your AI-powered email.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}