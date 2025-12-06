'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Brain, 
  Sparkles, 
  TrendingUp, 
  FileText, 
  DollarSign, 
  MessageSquare,
  Search,
  Calculator,
  BarChart3,
  Lightbulb,
  Info
} from 'lucide-react'
import { AIFeaturesOverview } from '@/components/ai/ai-features-overview'
import { SmartInvoiceGenerator } from '@/components/ai/smart-invoice-generator'

import { EmailAssistant } from '@/components/ai/email-assistant'

export default function AIPage() {
  const [activeFeature, setActiveFeature] = useState('')
  const contentRef = useRef<HTMLDivElement>(null)
  const [showOverview, setShowOverview] = useState(false)

  const aiFeatures = [
    {
      id: 'smart-invoice',
      title: 'Smart Invoice Generation',
      description: 'Auto-generate invoice descriptions and pricing',
      icon: FileText,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      id: 'email-assistant',
      title: 'AI Email Assistant',
      description: 'Generate professional emails with AI',
      icon: MessageSquare,
      color: 'bg-purple-50 text-purple-600'
    },
    {
      id: 'client-insights',
      title: 'Client Analytics',
      description: 'AI-powered client behavior analysis',
      icon: TrendingUp,
      color: 'bg-green-50 text-green-600'
    },
    {
      id: 'financial-forecast',
      title: 'Financial Forecasting',
      description: 'Predict revenue and cash flow',
      icon: DollarSign,
      color: 'bg-yellow-50 text-yellow-600'
    },
    {
      id: 'smart-search',
      title: 'Smart Search',
      description: 'Natural language search across all data',
      icon: Search,
      color: 'bg-indigo-50 text-indigo-600'
    },
    {
      id: 'task-automation',
      title: 'Task Intelligence',
      description: 'Auto-create and prioritize tasks',
      icon: Brain,
      color: 'bg-red-50 text-red-600'
    }
  ]

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Assistant</h1>
          <p className="text-gray-600">Supercharge your freelance business with AI-powered tools</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => setShowOverview(!showOverview)}
        >
          <Info className="w-4 h-4 mr-2" />
          {showOverview ? 'Hide Overview' : 'Show Overview'}
        </Button>
      </div>

      {showOverview && (
        <div className="mb-8">
          <AIFeaturesOverview />
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {aiFeatures.map((feature) => {
          const Icon = feature.icon
          return (
            <Card 
              key={feature.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                activeFeature === feature.id ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => {
                setActiveFeature(feature.id)
                setTimeout(() => {
                  contentRef.current?.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                  })
                }, 100)
              }}
            >
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-2`}>
                  <Icon className="w-6 h-6" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          )
        })}
      </div>

      {activeFeature && (
        <div ref={contentRef} className="w-full">
          {activeFeature === 'smart-invoice' && <SmartInvoiceGenerator />}
          {activeFeature === 'email-assistant' && <EmailAssistant />}
          {activeFeature === 'client-insights' && <ClientInsightsPanel />}
          {activeFeature === 'financial-forecast' && <FinancialForecast />}
          {activeFeature === 'smart-search' && <SmartSearchPanel />}
          {activeFeature === 'task-automation' && <TaskIntelligence />}
        </div>
      )}

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Lightbulb className="w-5 h-5 mr-2" />
            AI Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900">Pro Tip</h4>
              <p className="text-sm text-blue-700">Use specific context in your prompts for better AI results</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-900">Best Practice</h4>
              <p className="text-sm text-green-700">Review AI-generated content before sending to clients</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <h4 className="font-medium text-purple-900">Feature Request</h4>
              <p className="text-sm text-purple-700">Need a custom AI feature? Let us know!</p>
            </div>
          </div>
        </CardContent>
      </Card>


    </div>
  )
}

function SmartInvoiceGeneratorOld() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I\'m your AI invoice assistant powered by Groq. Describe your project work and I\'ll generate professional invoice items for you.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const sendMessage = async () => {
    if (!input.trim()) return
    
    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/ai/generate-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectData: input })
      })
      const result = await response.json()
      
      const aiMessage = {
        role: 'assistant',
        content: `Here are your invoice items:\n\n${JSON.stringify(result.items || result, null, 2)}`
      }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error generating your invoice. Please try again.'
      }
      setMessages(prev => [...prev, errorMessage])
    }
    setLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Brain className="w-5 h-5 mr-2 text-blue-600" />
          AI Invoice Chat (Powered by Groq)
        </CardTitle>
        <CardDescription>Chat with AI to generate professional invoice items</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-64 overflow-y-auto border rounded-lg p-4 space-y-3">
          {messages.map((message, index) => (
            <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-lg ${
                message.role === 'user' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-100 text-gray-900'
              }`}>
                <pre className="text-sm whitespace-pre-wrap font-sans">{message.content}</pre>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 p-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  <span className="text-sm">AI is thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex space-x-2">
          <Input
            placeholder="Describe your project work... (e.g., 'Built a React dashboard with authentication')"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          />
          <Button onClick={sendMessage} disabled={loading || !input.trim()}>
            <MessageSquare className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="text-xs text-gray-500 text-center">
          💡 Powered by Groq AI - Fast, free, and intelligent
        </div>
      </CardContent>
    </Card>
  )
}

function ClientInsightsPanel() {
  const [clients, setClients] = useState([])
  const [selectedClient, setSelectedClient] = useState('')
  const [insights, setInsights] = useState('')
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [loadingClients, setLoadingClients] = useState(true)

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients')
      const data = await response.json()
      setClients(data)
    } catch (error) {
      console.error('Failed to fetch clients:', error)
    } finally {
      setLoadingClients(false)
    }
  }

  const generateInsights = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/client-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: selectedClient })
      })
      const result = await response.json()
      setInsights(result.insights)
      setAnalytics(result.analytics)
    } catch (error) {
      setInsights('Error generating insights')
    }
    setLoading(false)
  }

  const selectedClientData = clients.find((c: any) => c.id === selectedClient)

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-green-50/30">
      <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-t-lg">
        <CardTitle className="flex items-center">
          <BarChart3 className="w-6 h-6 mr-3" />
          Client Analytics & Insights
          <div className="ml-auto flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs">AI Powered</span>
          </div>
        </CardTitle>
        <CardDescription className="text-green-100">Get AI-powered analysis of client relationships</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="space-y-4">
          <Select value={selectedClient} onValueChange={setSelectedClient}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={loadingClients ? "Loading clients..." : "Select a client"} />
            </SelectTrigger>
            <SelectContent side="bottom">
              {clients.map((client: any) => (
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
          
          <Button 
            onClick={generateInsights} 
            disabled={loading || !selectedClient}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            {loading ? 'Analyzing...' : 'Generate Insights'}
          </Button>
        </div>

        {selectedClientData && (
          <div className="bg-white/70 backdrop-blur border rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Selected Client</h4>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                {selectedClientData.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-medium">{selectedClientData.name}</div>
                <div className="text-sm text-gray-600">{selectedClientData.email}</div>
                {selectedClientData.company && (
                  <div className="text-sm text-gray-500">{selectedClientData.company}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {analytics && (
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/70 backdrop-blur border rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{analytics.consistency}%</div>
              <div className="text-sm text-gray-600">Consistency</div>
            </div>
            <div className="bg-white/70 backdrop-blur border rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{analytics.reliability}%</div>
              <div className="text-sm text-gray-600">Reliability</div>
            </div>
            <div className="bg-white/70 backdrop-blur border rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{analytics.satisfaction}%</div>
              <div className="text-sm text-gray-600">Satisfaction</div>
            </div>
          </div>
        )}

        {insights && (
          <div className="bg-white/70 backdrop-blur border rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Brain className="w-4 h-4 mr-2 text-green-600" />
              AI Analysis
            </h4>
            <div className="prose prose-sm max-w-none">
              <p className="text-gray-700 leading-relaxed">{insights}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function EmailAssistantPanel() {
  const [emailType, setEmailType] = useState('followup')
  const [context, setContext] = useState('')
  const [generatedEmail, setGeneratedEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const generateEmail = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/email-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: emailType, clientName: 'Client', context })
      })
      const result = await response.json()
      setGeneratedEmail(result.content)
    } catch (error) {
      setGeneratedEmail('Error generating email')
    }
    setLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email Assistant</CardTitle>
        <CardDescription>Generate professional emails for any situation</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select value={emailType} onValueChange={setEmailType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="bottom">
            <SelectItem value="followup">Follow-up Email</SelectItem>
            <SelectItem value="invoice">Invoice Email</SelectItem>
            <SelectItem value="project">Project Update</SelectItem>
            <SelectItem value="meeting">Meeting Request</SelectItem>
            <SelectItem value="proposal">Project Proposal</SelectItem>
            <SelectItem value="thank-you">Thank You Email</SelectItem>
          </SelectContent>
        </Select>
        <Textarea
          placeholder="Provide context for the email..."
          value={context}
          onChange={(e) => setContext(e.target.value)}
          rows={3}
        />
        <Button onClick={generateEmail} disabled={loading || !context}>
          <MessageSquare className="w-4 h-4 mr-2" />
          {loading ? 'Generating...' : 'Generate Email'}
        </Button>
        {generatedEmail && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Generated Email:</h4>
            <div className="text-sm whitespace-pre-wrap">{generatedEmail}</div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function FinancialForecast() {
  const [timeframe, setTimeframe] = useState('3months')
  const [forecast, setForecast] = useState('')
  const [forecastData, setForecastData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const generateForecast = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/financial-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeframe })
      })
      const result = await response.json()
      setForecast(result.forecast)
      setForecastData(result.data)
    } catch (error) {
      setForecast('Error generating forecast')
    }
    setLoading(false)
  }

  const getTimeframeLabel = (value: string) => {
    const labels = {
      '1month': 'Next Month',
      '3months': 'Next 3 Months',
      '6months': 'Next 6 Months',
      '1year': 'Next Year'
    }
    return labels[value as keyof typeof labels] || value
  }

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-yellow-50/30">
      <CardHeader className="bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-t-lg">
        <CardTitle className="flex items-center">
          <DollarSign className="w-6 h-6 mr-3" />
          Financial Forecasting
          <div className="ml-auto flex items-center space-x-1">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
            <span className="text-xs">AI Powered</span>
          </div>
        </CardTitle>
        <CardDescription className="text-yellow-100">AI-powered revenue and cash flow predictions</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="space-y-4">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent side="bottom">
              <SelectItem value="1month">Next Month</SelectItem>
              <SelectItem value="3months">Next 3 Months</SelectItem>
              <SelectItem value="6months">Next 6 Months</SelectItem>
              <SelectItem value="1year">Next Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            onClick={generateForecast} 
            disabled={loading}
            className="w-full bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700"
          >
            <Calculator className="w-4 h-4 mr-2" />
            {loading ? 'Analyzing...' : 'Generate Forecast'}
          </Button>
        </div>

        {forecastData && (
          <div className="space-y-4">
            <div className="bg-white/70 backdrop-blur border rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Revenue Forecast - {getTimeframeLabel(timeframe)}</h4>
              <div className="space-y-3">
                {forecastData.months?.map((month: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{month.name}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-yellow-500 to-orange-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min((month.revenue / forecastData.maxRevenue) * 100, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold text-gray-900">${month.revenue.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/70 backdrop-blur border rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-600">${forecastData.totalRevenue?.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Total Revenue</div>
              </div>
              <div className="bg-white/70 backdrop-blur border rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{forecastData.growthRate}%</div>
                <div className="text-sm text-gray-600">Growth Rate</div>
              </div>
            </div>
          </div>
        )}

        {forecast && (
          <div className="bg-white/70 backdrop-blur border rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Brain className="w-4 h-4 mr-2 text-yellow-600" />
              AI Analysis
            </h4>
            <div className="prose prose-sm max-w-none">
              <p className="text-gray-700 leading-relaxed">{forecast}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function SmartSearchPanel() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const performSearch = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/smart-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      })
      const result = await response.json()
      setResults(result.results)
      setSearchResults(result.items || [])
    } catch (error) {
      setResults('Error performing search')
    }
    setLoading(false)
  }

  const getItemIcon = (type: string) => {
    const icons = {
      client: '👤',
      project: '📁',
      invoice: '📄',
      task: '✅'
    }
    return icons[type as keyof typeof icons] || '📋'
  }

  const getItemColor = (type: string) => {
    const colors = {
      client: 'from-blue-500 to-blue-600',
      project: 'from-green-500 to-green-600',
      invoice: 'from-purple-500 to-purple-600',
      task: 'from-orange-500 to-orange-600'
    }
    return colors[type as keyof typeof colors] || 'from-gray-500 to-gray-600'
  }

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-indigo-50/30">
      <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-t-lg">
        <CardTitle className="flex items-center">
          <Search className="w-6 h-6 mr-3" />
          Smart Search
          <div className="ml-auto flex items-center space-x-1">
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
            <span className="text-xs">AI Powered</span>
          </div>
        </CardTitle>
        <CardDescription className="text-indigo-100">Search your CRM data using natural language</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="space-y-4">
          <Input
            placeholder="Ask anything... (e.g., 'Show me clients who haven't paid invoices')"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && performSearch()}
            className="w-full"
          />
          
          <Button 
            onClick={performSearch} 
            disabled={loading || !query}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
          >
            <Search className="w-4 h-4 mr-2" />
            {loading ? 'Searching...' : 'Search'}
          </Button>
        </div>

        {searchResults.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">Found {searchResults.length} results:</h4>
            {searchResults.map((item, index) => (
              <div key={index} className="bg-white/70 backdrop-blur border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 bg-gradient-to-r ${getItemColor(item.type)} rounded-lg flex items-center justify-center text-white text-lg`}>
                    {getItemIcon(item.type)}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{item.title}</div>
                    <div className="text-sm text-gray-600">{item.description}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {item.type.charAt(0).toUpperCase() + item.type.slice(1)} • {item.date}
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="text-xs">
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {results && (
          <div className="bg-white/70 backdrop-blur border rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Brain className="w-4 h-4 mr-2 text-indigo-600" />
              AI Analysis
            </h4>
            <div className="prose prose-sm max-w-none">
              <p className="text-gray-700 leading-relaxed">{results}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function TaskIntelligence() {
  const [projectDescription, setProjectDescription] = useState('')
  const [generatedTasks, setGeneratedTasks] = useState('')
  const [taskList, setTaskList] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const generateTasks = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/task-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectDescription })
      })
      const result = await response.json()
      setGeneratedTasks(result.analysis)
      setTaskList(result.tasks || [])
    } catch (error) {
      setGeneratedTasks('Error generating tasks')
    }
    setLoading(false)
  }

  const getPriorityColor = (priority: string) => {
    const colors = {
      URGENT: 'bg-red-500 text-white',
      HIGH: 'bg-orange-500 text-white',
      MEDIUM: 'bg-yellow-500 text-white',
      LOW: 'bg-green-500 text-white'
    }
    return colors[priority as keyof typeof colors] || 'bg-gray-500 text-white'
  }

  const getPriorityIcon = (priority: string) => {
    const icons = {
      URGENT: '🔥',
      HIGH: '⚡',
      MEDIUM: '📋',
      LOW: '📝'
    }
    return icons[priority as keyof typeof icons] || '📋'
  }

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-red-50/30">
      <CardHeader className="bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-t-lg">
        <CardTitle className="flex items-center">
          <Brain className="w-6 h-6 mr-3" />
          Task Intelligence
          <div className="ml-auto flex items-center space-x-1">
            <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
            <span className="text-xs">AI Powered</span>
          </div>
        </CardTitle>
        <CardDescription className="text-red-100">Auto-generate tasks and priorities from project descriptions</CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="space-y-4">
          <Textarea
            placeholder="Describe your project... (e.g., 'Build an e-commerce website with payment integration')"
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            rows={4}
            className="w-full"
          />
          
          <Button 
            onClick={generateTasks} 
            disabled={loading || !projectDescription}
            className="w-full bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700"
          >
            <Brain className="w-4 h-4 mr-2" />
            {loading ? 'Generating...' : 'Generate Tasks'}
          </Button>
        </div>

        {taskList.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">Generated Task List ({taskList.length} tasks):</h4>
            <div className="space-y-2">
              {taskList.map((task, index) => (
                <div key={index} className="bg-white/70 backdrop-blur border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-lg">{getPriorityIcon(task.priority)}</span>
                        <h5 className="font-medium text-gray-900">{task.title}</h5>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>⏱️ {task.estimatedHours}h</span>
                        <span>📅 {task.dueDate}</span>
                        {task.dependencies && (
                          <span>🔗 {task.dependencies.length} dependencies</span>
                        )}
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="text-xs">
                      Add to CRM
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {generatedTasks && (
          <div className="bg-white/70 backdrop-blur border rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Brain className="w-4 h-4 mr-2 text-red-600" />
              AI Analysis & Recommendations
            </h4>
            <div className="prose prose-sm max-w-none">
              <p className="text-gray-700 leading-relaxed">{generatedTasks}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}