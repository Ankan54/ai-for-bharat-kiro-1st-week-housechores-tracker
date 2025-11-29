import { useState, useMemo } from 'react'

export default function Dashboard({ chores, familyMembers }) {
  const [selectedMember, setSelectedMember] = useState(null)
  const [dateFilter, setDateFilter] = useState('all') // all, today, week, overdue

  const filteredChores = useMemo(() => {
    let filtered = chores

    // Filter by member
    if (selectedMember) {
      filtered = filtered.filter(c => c.assigned_to === selectedMember)
    }

    // Filter by date
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    if (dateFilter === 'today') {
      filtered = filtered.filter(c => {
        if (!c.due_date) return false
        const dueDate = new Date(c.due_date)
        dueDate.setHours(0, 0, 0, 0)
        return dueDate.getTime() === today.getTime()
      })
    } else if (dateFilter === 'week') {
      const weekFromNow = new Date(today)
      weekFromNow.setDate(weekFromNow.getDate() + 7)
      filtered = filtered.filter(c => {
        if (!c.due_date) return false
        const dueDate = new Date(c.due_date)
        return dueDate >= today && dueDate <= weekFromNow
      })
    } else if (dateFilter === 'overdue') {
      filtered = filtered.filter(c => {
        if (!c.due_date) return false
        return new Date(c.due_date) < today && c.status !== 'done'
      })
    }

    return filtered
  }, [chores, selectedMember, dateFilter])

  const stats = useMemo(() => {
    const total = filteredChores.length
    const todo = filteredChores.filter(c => c.status === 'todo').length
    const inProgress = filteredChores.filter(c => c.status === 'in_progress').length
    const done = filteredChores.filter(c => c.status === 'done').length
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const overdue = filteredChores.filter(c => 
      c.due_date && new Date(c.due_date) < today && c.status !== 'done'
    ).length

    const totalMinutes = filteredChores
      .filter(c => c.estimated_minutes && c.status !== 'done')
      .reduce((sum, c) => sum + c.estimated_minutes, 0)

    return { total, todo, inProgress, done, overdue, totalMinutes }
  }, [filteredChores])

  const memberStats = useMemo(() => {
    return familyMembers.map(member => {
      const memberChores = chores.filter(c => c.assigned_to === member.id)
      const total = memberChores.length
      const completed = memberChores.filter(c => c.status === 'done').length
      const pending = memberChores.filter(c => c.status !== 'done').length
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

      return {
        ...member,
        total,
        completed,
        pending,
        completionRate
      }
    })
  }, [chores, familyMembers])

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-5">
        <div className="space-y-4">
          {/* Family Member Pills */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-3 uppercase tracking-wider">
              Family Members
            </label>
            <div className="flex gap-2 flex-wrap">
              {familyMembers.map(member => (
                <button
                  key={member.id}
                  onClick={() => setSelectedMember(selectedMember === member.id ? null : member.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${
                    selectedMember === member.id
                      ? 'text-white shadow-lg hover:shadow-xl scale-105'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border-2 shadow-md hover:shadow-lg hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: selectedMember === member.id ? member.color : undefined,
                    borderColor: selectedMember === member.id ? 'transparent' : member.color
                  }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: member.color }}
                  />
                  {member.name}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range Segmented Buttons */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-3 uppercase tracking-wider">
              Date Range
            </label>
            <div className="inline-flex rounded-lg border-2 border-gray-200 bg-gray-50 p-1 shadow-md">
              <button
                onClick={() => setDateFilter('today')}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                  dateFilter === 'today'
                    ? 'bg-white text-purple-700 shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Today
              </button>
              <button
                onClick={() => setDateFilter('week')}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                  dateFilter === 'week'
                    ? 'bg-white text-purple-700 shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                This Week
              </button>
              <button
                onClick={() => setDateFilter('all')}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                  dateFilter === 'all'
                    ? 'bg-white text-purple-700 shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                All
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard
          title="Total"
          value={stats.total}
          icon="📋"
          color="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          title="To Do"
          value={stats.todo}
          icon="⏳"
          color="bg-gradient-to-br from-amber-400 to-orange-500"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          icon="🔄"
          color="bg-gradient-to-br from-purple-500 to-purple-600"
        />
        <StatCard
          title="Done"
          value={stats.done}
          icon="✅"
          color="bg-gradient-to-br from-emerald-500 to-emerald-600"
        />
        <StatCard
          title="Overdue"
          value={stats.overdue}
          icon="⚠️"
          color="bg-gradient-to-br from-red-500 to-red-600"
        />
      </div>

      {/* Member Performance */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
        <h2 className="text-lg font-bold mb-4 text-gray-900">👥 Performance</h2>
        <div className="space-y-3">
          {memberStats.map(member => (
            <div key={member.id} className="border-l-4 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-all cursor-pointer" style={{ borderLeftColor: member.color }}>
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-full ring-2 ring-white shadow-sm"
                    style={{ backgroundColor: member.color }}
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{member.name}</h3>
                    <p className="text-xs text-gray-500">
                      {member.completed}/{member.total} tasks
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900">{member.completionRate}%</p>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2 shadow-inner">
                <div
                  className="h-2 rounded-full transition-all shadow-sm"
                  style={{
                    width: `${member.completionRate}%`,
                    backgroundColor: member.color
                  }}
                />
              </div>
              
              <div className="flex gap-3 mt-2 text-xs">
                <span className="text-gray-600">
                  <span className="font-semibold text-amber-600">{member.pending}</span> pending
                </span>
                <span className="text-gray-600">
                  <span className="font-semibold text-emerald-600">{member.completed}</span> done
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filtered Chores List */}
      {filteredChores.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4 text-gray-900">📝 Tasks ({filteredChores.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredChores.map(chore => {
              const member = familyMembers.find(m => m.id === chore.assigned_to)
              const isOverdue = chore.due_date && new Date(chore.due_date) < new Date() && chore.status !== 'done'
              
              return (
                <div
                  key={chore.id}
                  className="bg-white rounded-xl shadow-lg border-l-4 p-4 hover:shadow-xl transition-all cursor-pointer hover:-translate-y-1"
                  style={{ borderLeftColor: member?.color }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full flex-shrink-0 ring-2 ring-white shadow-md"
                        style={{ backgroundColor: member?.color }}
                      />
                      <div>
                        <p className="text-xs text-gray-500 font-medium">{member?.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isOverdue && (
                        <span className="text-red-600 text-lg" title="Overdue">🔴</span>
                      )}
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                        chore.status === 'done' ? 'bg-emerald-100 text-emerald-700' :
                        chore.status === 'in_progress' ? 'bg-purple-100 text-purple-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {chore.status === 'in_progress' ? 'In Progress' : 
                         chore.status === 'done' ? 'Done' : 'To Do'}
                      </span>
                    </div>
                  </div>
                  
                  <h3 className="font-bold text-gray-900 text-base mb-3 leading-tight">
                    {chore.title}
                    {isOverdue && <span className="ml-2 text-red-600">⚠️</span>}
                  </h3>
                  
                  <div className="flex items-center gap-2 flex-wrap">
                    {chore.due_date && (
                      <span className={`text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                        📅 {new Date(chore.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                    {chore.estimated_minutes && (
                      <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-700 font-medium flex items-center gap-1">
                        ⏱️ {chore.estimated_minutes}m
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ title, value, icon, color }) {
  const iconMap = {
    '📋': '📋',
    '⏳': '⏳',
    '🔄': '🔄',
    '✅': '✅',
    '⚠️': '⚠️'
  }

  return (
    <div 
      className="relative rounded-xl shadow-lg border border-gray-200 p-5 text-center hover:shadow-2xl transition-all hover:scale-105 cursor-pointer overflow-hidden min-h-[110px] flex flex-col justify-center"
      style={{ background: color }}
    >
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-10" style={{ 
        backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,.05) 10px, rgba(0,0,0,.05) 20px)'
      }}></div>
      
      <div className="relative z-10">
        <div className="text-3xl mb-2 opacity-70">
          {iconMap[icon] || icon}
        </div>
        <p className="text-[48px] font-bold text-gray-900 leading-none">{value}</p>
        <p className="text-xs text-gray-700 mt-2 font-bold uppercase tracking-wider">{title}</p>
      </div>
    </div>
  )
}
