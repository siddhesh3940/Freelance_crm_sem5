'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  Home, 
  Users, 
  FolderOpen, 
  FileText, 
  CheckSquare, 
  Brain,
  Settings,
  Plus,
  X,
  Code,
  Zap,
  Mail,
  BarChart3,
  MessageSquare,
  Bot,
  Lightbulb
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface GlobalSearchProps {
  isOpen: boolean
  onClose: () => void
}

const searchableContent = [
  // Navigation
  { 
    name: 'Dashboard', 
    path: '/dashboard', 
    icon: Home, 
    description: 'Overview and statistics',
    category: 'Navigation',
    keywords: ['home', 'overview', 'stats', 'main']
  },
  { 
    name: 'Clients', 
    path: '/dashboard/clients', 
    icon: Users, 
    description: 'Manage your clients',
    category: 'Navigation',
    keywords: ['customers', 'people', 'contacts']
  },
  { 
    name: 'Projects', 
    path: '/dashboard/projects', 
    icon: FolderOpen, 
    description: 'Track your projects',
    category: 'Navigation',
    keywords: ['work', 'jobs', 'portfolio']
  },
  { 
    name: 'Invoices', 
    path: '/dashboard/invoices', 
    icon: FileText, 
    description: 'Billing and payments',
    category: 'Navigation',
    keywords: ['bills', 'payments', 'money', 'finance']
  },
  { 
    name: 'Tasks', 
    path: '/dashboard/tasks', 
    icon: CheckSquare, 
    description: 'Manage your tasks',
    category: 'Navigation',
    keywords: ['todo', 'work', 'assignments']
  },
  { 
    name: 'AI Assistant', 
    path: '/dashboard/ai', 
    icon: Brain, 
    description: 'AI-powered tools',
    category: 'Navigation',
    keywords: ['artificial intelligence', 'smart', 'automation', 'bot']
  },
  { 
    name: 'Settings', 
    path: '/dashboard/settings', 
    icon: Settings, 
    description: 'Account settings',
    category: 'Navigation',
    keywords: ['preferences', 'config', 'profile']
  },

  // Quick Actions
  { 
    name: 'New Client', 
    path: '/dashboard/clients?new=true', 
    icon: Users, 
    description: 'Add a new client',
    category: 'Actions',
    keywords: ['create', 'add', 'customer']
  },
  { 
    name: 'New Project', 
    path: '/dashboard/projects?new=true', 
    icon: FolderOpen, 
    description: 'Create a new project',
    category: 'Actions',
    keywords: ['create', 'add', 'work', 'job']
  },
  { 
    name: 'New Invoice', 
    path: '/dashboard/invoices?new=true', 
    icon: FileText, 
    description: 'Generate an invoice',
    category: 'Actions',
    keywords: ['create', 'bill', 'payment']
  },
  { 
    name: 'New Task', 
    path: '/dashboard/tasks?new=true', 
    icon: CheckSquare, 
    description: 'Create a new task',
    category: 'Actions',
    keywords: ['create', 'add', 'todo']
  },

  // AI Features
  { 
    name: 'AI Chat', 
    path: '/dashboard/ai#chat', 
    icon: MessageSquare, 
    description: 'Chat with AI assistant',
    category: 'AI Features',
    keywords: ['ai', 'chat', 'assistant', 'help', 'bot', 'conversation']
  },
  { 
    name: 'Email Assistant', 
    path: '/dashboard/ai#email', 
    icon: Mail, 
    description: 'AI-powered email generation',
    category: 'AI Features',
    keywords: ['ai', 'email', 'compose', 'write', 'assistant']
  },
  { 
    name: 'Smart Invoice Generator', 
    path: '/dashboard/ai#invoice', 
    icon: Zap, 
    description: 'Generate invoices with AI',
    category: 'AI Features',
    keywords: ['ai', 'invoice', 'smart', 'generate', 'automatic']
  },
  { 
    name: 'Client Insights', 
    path: '/dashboard/ai#insights', 
    icon: BarChart3, 
    description: 'AI-powered client analytics',
    category: 'AI Features',
    keywords: ['ai', 'analytics', 'insights', 'data', 'client', 'analysis']
  },
  { 
    name: 'Task Intelligence', 
    path: '/dashboard/ai#tasks', 
    icon: Lightbulb, 
    description: 'Smart task suggestions',
    category: 'AI Features',
    keywords: ['ai', 'tasks', 'smart', 'suggestions', 'intelligence']
  },

  // Components
  { 
    name: 'Floating Chat Widget', 
    path: '/dashboard/ai', 
    icon: Bot, 
    description: 'AI chat widget component',
    category: 'Components',
    keywords: ['ai', 'chat', 'widget', 'floating', 'component']
  },
  { 
    name: 'Currency Selector', 
    path: '/dashboard/settings', 
    icon: Settings, 
    description: 'Multi-currency support',
    category: 'Components',
    keywords: ['currency', 'money', 'international', 'exchange']
  },
  { 
    name: 'Dashboard Stats', 
    path: '/dashboard', 
    icon: BarChart3, 
    description: 'Statistics and metrics',
    category: 'Components',
    keywords: ['stats', 'metrics', 'analytics', 'dashboard']
  },

  // Files & Code
  { 
    name: 'AI Features Overview', 
    path: '/dashboard/ai', 
    icon: Code, 
    description: 'components/ai/ai-features-overview.tsx',
    category: 'Files',
    keywords: ['ai', 'features', 'overview', 'component', 'code']
  },
  { 
    name: 'Sidebar Component', 
    path: '/dashboard', 
    icon: Code, 
    description: 'components/dashboard/sidebar.tsx',
    category: 'Files',
    keywords: ['sidebar', 'navigation', 'component', 'code']
  },
  { 
    name: 'Global Search', 
    path: '/dashboard', 
    icon: Code, 
    description: 'components/ui/global-search.tsx',
    category: 'Files',
    keywords: ['search', 'global', 'component', 'code']
  }
]

export function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const router = useRouter()

  const filteredItems = searchableContent.filter(item => {
    const searchTerm = query.toLowerCase()
    return (
      item.name.toLowerCase().includes(searchTerm) ||
      item.description.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm) ||
      item.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm))
    )
  })

  const groupedItems = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {} as Record<string, typeof filteredItems>)

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setSelectedIndex(0)
    }
  }, [isOpen])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => (prev + 1) % filteredItems.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length)
    } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
      e.preventDefault()
      router.push(filteredItems[selectedIndex].path)
      onClose()
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  const handleItemClick = (path: string) => {
    router.push(path)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl mx-4 bg-white/95 backdrop-blur-xl border border-gray-200/50 rounded-lg shadow-xl">
        <div className="flex items-center border-b border-gray-200/50 px-4">
          <Search className="h-4 w-4 text-gray-400 mr-3" />
          <Input
            placeholder="Search anything... (try 'ai', 'email', 'invoice')"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent text-base"
            autoFocus
          />
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-md">
            <X className="h-4 w-4 text-gray-400" />
          </button>
        </div>
        
        <div className="max-h-[500px] overflow-y-auto">
          {Object.keys(groupedItems).length > 0 ? (
            <div className="p-2">
              {Object.entries(groupedItems).map(([category, items]) => (
                <div key={category} className="mb-4">
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {category}
                  </div>
                  {items.map((item, index) => {
                    const globalIndex = filteredItems.indexOf(item)
                    const Icon = item.icon
                    return (
                      <div
                        key={`${item.path}-${index}`}
                        className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                          globalIndex === selectedIndex
                            ? 'bg-blue-50 border border-blue-200'
                            : 'hover:bg-gray-50'
                        }`}
                        onClick={() => handleItemClick(item.path)}
                      >
                        <Icon className="h-4 w-4 text-gray-500 mr-3" />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.description}</div>
                        </div>
                        {category === 'Actions' && (
                          <Plus className="h-3 w-3 text-gray-400" />
                        )}
                        {category === 'AI Features' && (
                          <Brain className="h-3 w-3 text-blue-500" />
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              {query ? `No results found for "${query}"` : 'Start typing to search...'}
            </div>
          )}
        </div>
        
        <div className="border-t border-gray-200/50 px-4 py-3 text-xs text-gray-500">
          Use ↑↓ to navigate, Enter to select, Esc to close
        </div>
      </div>
    </div>
  )
}