'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TaskForm } from '@/components/tasks/task-form'
import { 
  Plus, 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  Calendar,
  User,
  FolderOpen,
  MoreVertical,
  Edit,
  Trash2
} from 'lucide-react'
import { formatDate } from '@/lib/utils'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface Task {
  id: string
  title: string
  description?: string
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  dueDate?: string
  project?: {
    name: string
    client: {
      name: string
    }
  }
}

const priorityColors = {
  URGENT: 'bg-red-500 text-white',
  HIGH: 'bg-orange-500 text-white',
  MEDIUM: 'bg-yellow-500 text-white',
  LOW: 'bg-green-500 text-white'
}

const statusColors = {
  TODO: 'from-slate-500 to-slate-600',
  IN_PROGRESS: 'from-blue-500 to-blue-600',
  COMPLETED: 'from-green-500 to-green-600'
}

const statusIcons = {
  TODO: CheckSquare,
  IN_PROGRESS: Clock,
  COMPLETED: CheckSquare
}

function SortableTaskCard({ task, onEdit, onDelete }: { 
  task: Task
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-lg border border-gray-200 p-4 mb-3 cursor-grab hover:shadow-lg transition-all duration-200 group ${
        isDragging ? 'opacity-50 rotate-2 scale-105' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-gray-900 text-sm leading-tight">{task.title}</h4>
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation()
              onEdit(task)
            }}
          >
            <Edit className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(task.id)
            }}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
      
      {task.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">{task.description}</p>
      )}
      
      <div className="flex items-center justify-between mb-2">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
        {task.dueDate && (
          <div className="flex items-center text-xs text-gray-500">
            <Calendar className="w-3 h-3 mr-1" />
            {formatDate(task.dueDate)}
          </div>
        )}
      </div>
      
      {task.project && (
        <div className="flex items-center text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
          <FolderOpen className="w-3 h-3 mr-1" />
          <span className="truncate">{task.project.name}</span>
          <span className="mx-1">•</span>
          <User className="w-3 h-3 mr-1" />
          <span className="truncate">{task.project.client.name}</span>
        </div>
      )}
    </div>
  )
}

function KanbanColumn({ 
  status, 
  tasks, 
  onEdit, 
  onDelete 
}: { 
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED'
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}) {
  const Icon = statusIcons[status]
  
  return (
    <Card className="h-fit">
      <CardHeader className={`bg-gradient-to-r ${statusColors[status]} text-white rounded-t-lg`}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Icon className="w-5 h-5 mr-2" />
            {status.replace('_', ' ')} ({tasks.length})
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 min-h-[500px]">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-gray-400">
              <div className="text-center">
                <Icon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No tasks</p>
              </div>
            </div>
          ) : (
            tasks.map((task) => (
              <SortableTaskCard
                key={task.id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </SortableContext>
      </CardContent>
    </Card>
  )
}

export default function TasksPage() {
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const { data: tasks, isLoading, refetch } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const response = await fetch('/api/tasks')
      if (!response.ok) throw new Error('Failed to fetch tasks')
      return response.json()
    }
  })

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const todoTasks = tasks?.filter((t: Task) => t.status === 'TODO') || []
  const inProgressTasks = tasks?.filter((t: Task) => t.status === 'IN_PROGRESS') || []
  const completedTasks = tasks?.filter((t: Task) => t.status === 'COMPLETED') || []

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks?.find((t: Task) => t.id === event.active.id)
    setActiveTask(task || null)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const taskId = active.id as string
    const newStatus = over.id as string

    // Find the task and check if status actually changed
    const task = tasks?.find((t: Task) => t.id === taskId)
    if (!task || task.status === newStatus) return

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })
      
      if (response.ok) {
        refetch()
      }
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return
    
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        refetch()
      }
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Task Management
          </h1>
          <p className="text-gray-600">Drag and drop to organize your workflow</p>
        </div>
        <Button 
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </div>

      {(showForm || editingTask) && (
        <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-blue-50/30">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
            <CardTitle>
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TaskForm 
              onSuccess={() => {
                setShowForm(false)
                setEditingTask(null)
                refetch()
              }}
              task={editingTask}
            />
          </CardContent>
        </Card>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid lg:grid-cols-3 gap-6">
          <SortableContext id="TODO" items={todoTasks.map(t => t.id)}>
            <KanbanColumn
              status="TODO"
              tasks={todoTasks}
              onEdit={setEditingTask}
              onDelete={handleDeleteTask}
            />
          </SortableContext>

          <SortableContext id="IN_PROGRESS" items={inProgressTasks.map(t => t.id)}>
            <KanbanColumn
              status="IN_PROGRESS"
              tasks={inProgressTasks}
              onEdit={setEditingTask}
              onDelete={handleDeleteTask}
            />
          </SortableContext>

          <SortableContext id="COMPLETED" items={completedTasks.map(t => t.id)}>
            <KanbanColumn
              status="COMPLETED"
              tasks={completedTasks}
              onEdit={setEditingTask}
              onDelete={handleDeleteTask}
            />
          </SortableContext>
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-xl rotate-3 scale-105">
              <h4 className="font-semibold text-gray-900 text-sm">{activeTask.title}</h4>
              {activeTask.description && (
                <p className="text-xs text-gray-600 mt-1">{activeTask.description}</p>
              )}
              <div className="flex items-center justify-between mt-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[activeTask.priority]}`}>
                  {activeTask.priority}
                </span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}