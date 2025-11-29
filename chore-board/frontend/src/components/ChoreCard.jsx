import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export default function ChoreCard({ chore, member, onDelete, onStatusChange }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: chore.id.toString() })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    borderLeftColor: member?.color || '#ccc'
  }

  const isOverdue = chore.due_date && new Date(chore.due_date) < new Date() && chore.status !== 'done'

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white border-l-4 rounded-lg p-3 shadow-md hover:shadow-xl transition-all group"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 
          className="font-semibold text-gray-900 flex-1 text-sm leading-tight flex items-center gap-1" 
          {...attributes} 
          {...listeners} 
          style={{ cursor: 'move' }}
        >
          <span>{chore.title}</span>
          {isOverdue && <span className="text-red-600 text-base">⚠️</span>}
        </h3>
        <div className="flex items-center gap-1 ml-2">
          {isOverdue && (
            <span className="text-red-600 text-sm" title="Overdue">🔴</span>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            className="text-gray-400 hover:text-red-600 text-xs opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mb-2">
        <div
          className="w-5 h-5 rounded-full ring-2 ring-white shadow-sm"
          style={{ backgroundColor: member?.color }}
          title={member?.name}
        />
        <span className="text-xs text-gray-600 font-medium">{member?.name}</span>
      </div>

      <div className="flex gap-1.5 flex-wrap mb-2">
        {chore.due_date && (
          <span className={`text-xs px-2 py-0.5 rounded-md font-medium shadow-sm ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
            📅 {new Date(chore.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
        {chore.estimated_minutes && (
          <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 font-medium shadow-sm">
            ⏱️ {chore.estimated_minutes}m
          </span>
        )}
      </div>

      {onStatusChange && (
        <select
          value={chore.status}
          onChange={(e) => {
            e.stopPropagation()
            onStatusChange(e.target.value)
          }}
          className="w-full text-xs px-2 py-1 border border-gray-200 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
          onClick={(e) => e.stopPropagation()}
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      )}
    </div>
  )
}
