'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatDate } from '@/lib/utils'
import { ClientInsights } from '@/components/ai/client-insights'
import { Mail, Phone, Building, Edit, Trash2, Brain, Calendar, Check, X } from 'lucide-react'

interface Client {
  id: string
  name: string
  email?: string
  phone?: string
  company?: string
  status: string
  createdAt: string
  _count: {
    projects: number
    invoices: number
  }
}

interface ClientListProps {
  clients: Client[]
  isLoading: boolean
}

export function ClientList({ clients, isLoading }: ClientListProps) {
  const [selectedClient, setSelectedClient] = useState<string | null>(null)
  const [editingClient, setEditingClient] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [deletingClient, setDeletingClient] = useState<string | null>(null)

  const handleDeleteClient = async (clientId: string) => {
    if (!confirm('Are you sure you want to delete this client? This action cannot be undone.')) {
      return
    }
    
    setDeletingClient(clientId)
    try {
      const response = await fetch(`/api/clients/${clientId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        // Refresh the page to update the list
        window.location.reload()
      } else {
        const errorData = await response.json()
        alert(`Failed to delete client: ${errorData.error}`)
      }
    } catch (error) {
      console.error('Error deleting client:', error)
      alert('Failed to delete client. Please try again.')
    } finally {
      setDeletingClient(null)
    }
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading clients...</div>
  }

  if (!clients.length) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-gray-500">No clients found. Add your first client to get started.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {clients.map((client) => (
        <Card key={client.id} className="hover:shadow-lg transition-shadow duration-200">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  {editingClient === client.id ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="text-lg font-semibold h-8"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <h3 className="font-semibold text-lg truncate">{client.name}</h3>
                  )}
                  {client.company && (
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <Building className="w-4 h-4 mr-1 flex-shrink-0" />
                      <span className="truncate">{client.company}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end space-y-1 ml-2">
                  <span className="text-xs text-gray-400">{formatDate(client.createdAt)}</span>
                  <div className="flex gap-1">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedClient(selectedClient === client.id ? null : client.id)}
                    >
                      <Brain className="w-4 h-4" />
                    </Button>
                    {editingClient === client.id ? (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            if (editName && editName !== client.name) {
                              fetch(`/api/clients/${client.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ name: editName })
                              }).then(() => window.location.reload())
                            }
                            setEditingClient(null)
                          }}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setEditingClient(null)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            setEditingClient(client.id)
                            setEditName(client.name)
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDeleteClient(client.id)}
                          disabled={deletingClient === client.id}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                {client.email && (
                  <div className="flex items-center text-sm">
                    <Mail className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center text-sm">
                    <Phone className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                    <span>{client.phone}</span>
                  </div>
                )}
              </div>
              
              <div className="pt-2 border-t">
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="text-center">
                    <div className="font-medium text-lg text-gray-900">{client._count.projects}</div>
                    <div>Projects</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-lg text-gray-900">{client._count.invoices}</div>
                    <div>Invoices</div>
                  </div>
                </div>

              </div>
            </div>
            
            {selectedClient === client.id && (
              <div className="mt-4 pt-4 border-t">
                <ClientInsights clientId={client.id} clientName={client.name} />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}