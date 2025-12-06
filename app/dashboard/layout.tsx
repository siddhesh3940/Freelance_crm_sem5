'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { CurrencyProvider } from '@/contexts/currency-context'
import { FloatingChat } from '@/components/ai/floating-chat'
import { GlobalSearch } from '@/components/ui/global-search'
import { Toaster } from 'sonner'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn')
    if (!loggedIn) {
      router.push('/login')
    } else {
      setIsLoggedIn(true)
    }
    setIsLoading(false)
  }, [router])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        handleSearchOpen()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSearchOpen = () => {
    setIsSearchOpen(true)
    setIsSidebarCollapsed(true)
  }

  const handleSearchClose = () => {
    setIsSearchOpen(false)
    setIsSidebarCollapsed(false)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
      </div>
    )
  }

  if (!isLoggedIn) {
    return null
  }

  return (
    <CurrencyProvider>
      <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <Sidebar isCollapsed={isSidebarCollapsed} onToggleCollapse={setIsSidebarCollapsed} />
        <main className="flex-1 min-w-0 overflow-y-auto">
          {/* Sticky Header with Search and Currency Selector */}
          <div className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <div className="p-6 max-w-full">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSearchOpen}
                    className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  >
                    <Search className="w-4 h-4" />
                    <span className="hidden sm:inline">Search...</span>
                    <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-xs font-medium text-gray-500 bg-gray-100 border border-gray-200 rounded">
                      ⌘K
                    </kbd>
                  </Button>
                </div>
                
                <div className="flex items-center space-x-4">
                  {/** Keep header stable across route changes */}
                  {/* eslint-disable-next-line @typescript-eslint/no-var-requires */}
                  {require('../../components/ui/currency-selector') && (
                    // dynamic require to avoid re-mounts across routes
                    (() => {
                      // eslint-disable-next-line @typescript-eslint/no-require-imports
                      const { CurrencySelector } = require('../../components/ui/currency-selector')
                      return <CurrencySelector className="z-50" />
                    })()
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="p-6 max-w-full">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
      <FloatingChat />
      <GlobalSearch isOpen={isSearchOpen} onClose={handleSearchClose} />
      <Toaster position="top-right" richColors />
    </CurrencyProvider>
  )
}