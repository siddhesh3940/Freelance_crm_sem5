'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { 
  LayoutDashboard, 
  Users, 
  FolderOpen, 
  FileText, 
  CheckSquare,
  Settings,
  LogOut,
  Brain,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Clients', href: '/dashboard/clients', icon: Users },
  { name: 'Projects', href: '/dashboard/projects', icon: FolderOpen },
  { name: 'Invoices', href: '/dashboard/invoices', icon: FileText },
  { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { name: 'AI Assistant', href: '/dashboard/ai', icon: Brain },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

interface SidebarProps {
  isCollapsed?: boolean
  onToggleCollapse?: (collapsed: boolean) => void
}

export function Sidebar({ isCollapsed = false, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname()

  return (
    <div className={cn(
      "h-full bg-gradient-to-b from-slate-900 to-slate-800 border-r border-slate-700 flex flex-col transition-all duration-300 relative flex-shrink-0",
      isCollapsed ? "w-16" : "w-64"
    )}>
      
      {/* Header */}
      <div className="p-4 relative">
        <div className={cn(
          "flex items-center",
          isCollapsed ? "justify-center" : "justify-between"
        )}>
          <div className={cn(
            "flex items-center",
            isCollapsed ? "" : "space-x-3"
          )}>
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            {!isCollapsed && (
              <div>
                <h2 className="text-lg font-bold text-white whitespace-nowrap">Freelance CRM</h2>
                <p className="text-slate-400 text-xs">AI-Powered Business</p>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggleCollapse?.(!isCollapsed)}
              className="text-slate-400 hover:text-white hover:bg-slate-700 p-1 h-8 w-8"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          )}
        </div>
        {/* Collapse button when sidebar is collapsed */}
        {isCollapsed && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onToggleCollapse?.(!isCollapsed)}
            className="absolute -right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white hover:bg-slate-700 p-1 h-6 w-6 bg-slate-800 border border-slate-600 rounded-full"
          >
            <ChevronRight className="w-3 h-3" />
          </Button>
        )}
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-3">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'group flex items-center text-sm font-medium rounded-xl mb-2 transition-all duration-300 ease-in-out relative transform hover:scale-105',
                isCollapsed ? 'px-2 py-3 justify-center' : 'px-3 py-3',
                isActive
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg backdrop-blur-sm'
                  : 'text-slate-300 hover:bg-slate-700/50 hover:text-white hover:backdrop-blur-sm'
              )}
              title={isCollapsed ? item.name : undefined}
            >
              <item.icon className={cn(
                'h-5 w-5 transition-all duration-200',
                isCollapsed ? '' : 'mr-3'
              )} />
              {!isCollapsed && <span>{item.name}</span>}
              {isActive && !isCollapsed && (
                <div className="absolute right-2 w-2 h-2 bg-white rounded-full" />
              )}
              {isActive && isCollapsed && (
                <div className="absolute -right-1 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-white rounded-full" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* User Profile Section - Hidden when collapsed */}
      {!isCollapsed && (
        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center p-3 rounded-xl bg-slate-800/50 backdrop-blur-sm hover:bg-slate-700/50 transition-all duration-200 cursor-pointer space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
              DU
            </div>
            <div className="flex-1">
              <div className="text-white text-sm font-medium">Demo User</div>
              <div className="text-slate-400 text-xs">admin@demo.com</div>
            </div>
          </div>
        </div>
      )}

      {/* Sign Out Button */}
      <div className="p-4">
        <button 
          onClick={() => { localStorage.removeItem('isLoggedIn'); window.location.href = '/login'; }} 
          className={cn(
            "flex items-center w-full py-2 text-sm font-medium text-slate-300 rounded-xl hover:bg-red-500/20 hover:text-red-300 transition-all duration-200 border border-slate-700/50 hover:border-red-500/30",
            isCollapsed ? "justify-center px-2" : "px-3"
          )}
          title={isCollapsed ? "Sign out" : undefined}
        >
          <LogOut className="h-4 w-4" />
          {!isCollapsed && <span className="ml-3">Sign out</span>}
        </button>
      </div>
    </div>
  )
}