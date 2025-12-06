'use client'

import { useQuery } from '@tanstack/react-query'
import { formatDate } from '@/lib/utils'

export function RecentActivity() {
  const { data: activities, isLoading } = useQuery({
    queryKey: ['recent-activity'],
    queryFn: async () => {
      // For now, return mock data. In production, this would fetch from /api/activity
      return [
        {
          id: 1,
          type: 'invoice',
          message: 'Invoice created successfully',
          timestamp: new Date().toISOString(),
        },
        {
          id: 2,
          type: 'project',
          message: 'New project added',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 3,
          type: 'client',
          message: 'Client information updated',
          timestamp: new Date(Date.now() - 172800000).toISOString(),
        },
        {
          id: 4,
          type: 'task',
          message: 'Task status updated',
          timestamp: new Date(Date.now() - 259200000).toISOString(),
        },
      ]
    }
  })

  if (isLoading) {
    return <div className="text-center py-4">Loading activities...</div>
  }

  return (
    <div className="space-y-4">
      {activities?.map((activity: any) => (
        <div key={activity.id} className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className={`w-2 h-2 rounded-full mt-2 ${
              activity.type === 'invoice' ? 'bg-green-500' :
              activity.type === 'project' ? 'bg-blue-500' :
              activity.type === 'client' ? 'bg-purple-500' :
              'bg-orange-500'
            }`}></div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-900">{activity.message}</p>
            <p className="text-xs text-gray-500">{formatDate(activity.timestamp)}</p>
          </div>
        </div>
      )) || []}
    </div>
  )
}