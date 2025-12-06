'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, FolderOpen, FileText, Users, TrendingUp } from 'lucide-react'
import { useCurrency } from '@/contexts/currency-context'

interface Stats {
  totalRevenue: number
  activeProjects: number
  pendingInvoices: number
  activeClients: number
}

export function DashboardStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const { formatAmount, getCurrencyIcon } = useCurrency()

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/dashboard/stats')
      if (!response.ok) {
        throw new Error('Failed to fetch stats')
      }
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
      // Set default stats on error
      setStats({
        totalRevenue: 0,
        activeProjects: 0,
        pendingInvoices: 0,
        activeClients: 0
      })
    } finally {
      setLoading(false)
    }
  }

  const CurrencyIcon = getCurrencyIcon()
  
  const statsData = useMemo(() => {
    if (!stats) return []
    return [
      {
        title: 'Total Revenue',
        value: formatAmount(stats.totalRevenue),
        icon: CurrencyIcon,
        color: 'from-green-500 to-emerald-600',
        bgColor: 'bg-green-50'
      },
      {
        title: 'Active Projects',
        value: stats.activeProjects.toString(),
        icon: FolderOpen,
        color: 'from-blue-500 to-blue-600',
        bgColor: 'bg-blue-50'
      },
      {
        title: 'Pending Invoices',
        value: stats.pendingInvoices.toString(),
        icon: FileText,
        color: 'from-orange-500 to-red-500',
        bgColor: 'bg-orange-50'
      },
      {
        title: 'Active Clients',
        value: stats.activeClients.toString(),
        icon: Users,
        color: 'from-purple-500 to-purple-600',
        bgColor: 'bg-purple-50'
      },
    ]
  }, [stats, formatAmount, CurrencyIcon])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-4 bg-gray-200 rounded animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Overview</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className={`${stat.bgColor} border-0 shadow-lg hover:shadow-xl transition-shadow duration-200 min-w-0 overflow-hidden`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-700 truncate">
                  {stat.title}
                </CardTitle>
                <div className={`w-10 h-10 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center shadow-md flex-shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-800 mb-1 truncate overflow-hidden">{stat.value}</div>
                <div className="flex items-center text-sm text-slate-600">
                  <TrendingUp className="w-4 h-4 mr-1 text-green-500 flex-shrink-0" />
                  <span className="truncate">+12% from last month</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}