import { DndContext, closestCorners, useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import ChoreCard from './ChoreCard'

const COLUMNS = [
  { id: 'todo', title: 'To Do', color: 'bg-yellow-100' },
  { id: 'in_progress', title: 'In Progress', color: 'bg-blue-100' },
  { id: 'done', title: 'Done', color: 'bg-green-100' }
]

function DroppableColumn({ column, children }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id
  })

  const statusColors = {
    todo: 'bg-amber-50 border-amber-200',
    in_progress: 'bg-purple-50 border-purple-200',
    done: 'bg-emerald-50 border-emerald-200'
  }

  return (
    <div 
      ref={setNodeRef}
      className={`rounded-xl border-2 p-3 transition-all shadow-lg ${statusColors[column.id]} ${isOver ? 'ring-2 ring-indigo-500 ring-offset-2 shadow-xl' : ''}`}
    >
      <h2 className="text-sm font-bold mb-3 text-gray-700 uppercase tracking-wide">{column.title}</h2>
      <div className="space-y-2 min-h-[300px]">
        {children}
      </div>
    </div>
  )
}

export default function BoardView({ chores, familyMembers, onUpdateChore, onDeleteChore }) {
  const [activeId, setActiveId] = useState(null)

  const handleDragStart = (event) => {
    setActiveId(event.active.id)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    
    if (over) {
      const choreId = parseInt(active.id)
      const currentChore = chores.find(c => c.id === choreId)
      
      // Check if dropped on a column
      let newStatus = over.id
      
      // If dropped on another chore, get that chore's status
      if (!['todo', 'in_progress', 'done'].includes(over.id)) {
        const targetChore = chores.find(c => c.id === parseInt(over.id))
        if (targetChore) {
          newStatus = targetChore.status
        }
      }
      
      // Only update if status changed
      if (currentChore && currentChore.status !== newStatus && ['todo', 'in_progress', 'done'].includes(newStatus)) {
        onUpdateChore(choreId, { status: newStatus })
      }
    }
    
    setActiveId(null)
  }

  const getChoresByStatus = (status) => {
    return chores.filter(c => c.status === status)
  }

  const getMemberById = (id) => {
    return familyMembers.find(m => m.id === id)
  }

  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {COLUMNS.map(column => (
          <DroppableColumn key={column.id} column={column}>
            <SortableContext
              items={getChoresByStatus(column.id).map(c => c.id.toString())}
              strategy={verticalListSortingStrategy}
            >
              {getChoresByStatus(column.id).map(chore => (
                <ChoreCard
                  key={chore.id}
                  chore={chore}
                  member={getMemberById(chore.assigned_to)}
                  onDelete={() => onDeleteChore(chore.id)}
                  onStatusChange={(newStatus) => onUpdateChore(chore.id, { status: newStatus })}
                />
              ))}
            </SortableContext>
          </DroppableColumn>
        ))}
      </div>
    </DndContext>
  )
}
