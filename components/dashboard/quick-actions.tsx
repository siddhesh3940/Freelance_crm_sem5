'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  Plus, 
  FileText, 
  Users, 
  FolderOpen, 
  CheckSquare, 
  Mail,
  Download,
  Send,
  Calendar,
  Phone
} from 'lucide-react'
import Link from 'next/link'

export function QuickActions() {
  const actions = [
    {
      title: 'New Client',
      description: 'Add a new client',
      icon: Users,
      href: '/dashboard/clients?action=add',
      color: 'bg-blue-500 hover:bg-blue-600',
      action: 'create-client'
    },
    {
      title: 'New Project',
      description: 'Start a new project',
      icon: FolderOpen,
      href: '/dashboard/projects?action=new',
      color: 'bg-green-500 hover:bg-green-600',
      action: 'create-project'
    },
    {
      title: 'Create Invoice',
      description: 'Generate new invoice',
      icon: FileText,
      href: '/dashboard/invoices?action=create',
      color: 'bg-purple-500 hover:bg-purple-600',
      action: 'create-invoice'
    },
    {
      title: 'Add Task',
      description: 'Create new task',
      icon: CheckSquare,
      href: '/dashboard/tasks?action=add',
      color: 'bg-orange-500 hover:bg-orange-600',
      action: 'create-task'
    },
    {
      title: 'Send Email',
      description: 'Smart AI Assistant',
      icon: Mail,
      href: '/dashboard/ai?feature=email',
      color: 'bg-indigo-500 hover:bg-indigo-600',
      action: 'send-email'
    },
    {
      title: 'Schedule Meeting',
      description: 'Book client meeting',
      icon: Calendar,
      href: '/dashboard/clients?action=schedule',
      color: 'bg-pink-500 hover:bg-pink-600',
      action: 'schedule-meeting'
    }
  ]

  return (
    <Card className="shadow-lg border-0 bg-white">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b">
        <CardTitle className="flex items-center text-lg">
          <Plus className="w-5 h-5 mr-2 text-blue-600" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {actions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.action} href={action.href}>
                <Button
                  variant="outline"
                  className="w-full h-20 flex flex-col items-center justify-center space-y-2 hover:shadow-md transition-all duration-200 border-2 hover:border-blue-300"
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color} text-white`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">{action.title}</div>
                    <div className="text-xs text-gray-500">{action.description}</div>
                  </div>
                </Button>
              </Link>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
