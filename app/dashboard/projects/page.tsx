'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ProjectForm } from '@/components/projects/project-form'
import { useCurrency } from '@/contexts/currency-context'
import { Plus, FolderOpen, Calendar, DollarSign, Filter, Trash2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function ProjectsPage() {
  const [showForm, setShowForm] = useState(false)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [deletingProject, setDeletingProject] = useState<string | null>(null)
  const { formatAmount, getCurrencyIcon } = useCurrency()

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      return
    }
    
    setDeletingProject(projectId)
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        // Refresh the page to update the list
        window.location.reload()
      } else {
        const errorData = await response.json()
        alert(`Failed to delete project: ${errorData.error}`)
      }
    } catch (error) {
      console.error('Error deleting project:', error)
      alert('Failed to delete project. Please try again.')
    } finally {
      setDeletingProject(null)
    }
  }

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await fetch('/api/projects')
      if (!response.ok) throw new Error('Failed to fetch projects')
      return response.json()
    }
  })

  const filteredProjects = projects?.filter((project: any) => {
    if (statusFilter === 'ALL') return true
    return project.status === statusFilter
  }) || []

  const statusCounts = {
    ALL: projects?.length || 0,
    ACTIVE: projects?.filter((p: any) => p.status === 'ACTIVE').length || 0,
    COMPLETED: projects?.filter((p: any) => p.status === 'COMPLETED').length || 0,
    ON_HOLD: projects?.filter((p: any) => p.status === 'ON_HOLD').length || 0,
    CANCELLED: projects?.filter((p: any) => p.status === 'CANCELLED').length || 0
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-gray-600">Manage your client projects</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {/* Status Filter */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filter by Status:</span>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">
              <div className="flex items-center justify-between w-full">
                <span>All Projects</span>
                <span className="ml-2 text-xs bg-gray-100 px-2 py-1 rounded">{statusCounts.ALL}</span>
              </div>
            </SelectItem>
            <SelectItem value="ACTIVE">
              <div className="flex items-center justify-between w-full">
                <span>Active</span>
                <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">{statusCounts.ACTIVE}</span>
              </div>
            </SelectItem>
            <SelectItem value="COMPLETED">
              <div className="flex items-center justify-between w-full">
                <span>Completed</span>
                <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{statusCounts.COMPLETED}</span>
              </div>
            </SelectItem>
            <SelectItem value="ON_HOLD">
              <div className="flex items-center justify-between w-full">
                <span>On Hold</span>
                <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">{statusCounts.ON_HOLD}</span>
              </div>
            </SelectItem>
            <SelectItem value="CANCELLED">
              <div className="flex items-center justify-between w-full">
                <span>Cancelled</span>
                <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded">{statusCounts.CANCELLED}</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Project</CardTitle>
          </CardHeader>
          <CardContent>
            <ProjectForm onSuccess={() => setShowForm(false)} />
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-center py-8">Loading projects...</div>
      ) : !filteredProjects?.length ? (
        <Card>
          <CardContent className="text-center py-12">
            <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {statusFilter === 'ALL' ? 'No projects yet' : `No ${statusFilter.toLowerCase().replace('_', ' ')} projects`}
            </h3>
            <p className="text-gray-500 mb-4">
              {statusFilter === 'ALL' 
                ? 'Create your first project to get started' 
                : `No projects found with ${statusFilter.toLowerCase().replace('_', ' ')} status`
              }
            </p>
            {statusFilter === 'ALL' && (
              <Button onClick={() => setShowForm(true)}>Create Project</Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project: any) => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow duration-200 group">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-lg truncate">{project.name}</h3>
                    <div className="flex items-center gap-2">
                      <span 
                        className={`px-2 py-1 rounded-full text-xs whitespace-nowrap cursor-pointer ${
                          project.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                          project.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                          project.status === 'ON_HOLD' ? 'bg-yellow-100 text-yellow-800' :
                          project.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}
                        onClick={() => {
                          const newStatus = prompt('Change status to (ACTIVE/COMPLETED/ON_HOLD/CANCELLED):', project.status)
                          if (newStatus && ['ACTIVE', 'COMPLETED', 'ON_HOLD', 'CANCELLED'].includes(newStatus)) {
                            fetch(`/api/projects/${project.id}`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ status: newStatus })
                            }).then(() => window.location.reload())
                          }
                        }}
                      >
                        {project.status.replace('_', ' ')}
                      </span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDeleteProject(project.id)}
                        disabled={deletingProject === project.id}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-gray-600 font-medium">{project.client.name}</p>
                    {project.description && (
                      <p className="text-sm text-gray-500 line-clamp-2">{project.description}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex items-center text-gray-500 text-sm">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>{project.startDate ? formatDate(project.startDate) : 'No start date'}</span>
                    </div>
                    {project.budget && (
                      <div className="flex items-center text-gray-600 text-sm min-w-0">
                        {(() => {
                          const CurrencyIcon = getCurrencyIcon()
                          return <CurrencyIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                        })()}
                        <span className="font-medium truncate">{formatAmount(project.budget)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}