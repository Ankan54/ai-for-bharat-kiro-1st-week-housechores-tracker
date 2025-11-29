import { useState, useEffect } from 'react'
import BoardView from './components/BoardView'
import Dashboard from './components/Dashboard'
import AddChoreModal from './components/AddChoreModal'
import FamilyMemberFilter from './components/FamilyMemberFilter'

const API_URL = 'http://localhost:8000/api'

function App() {
  const [chores, setChores] = useState([])
  const [familyMembers, setFamilyMembers] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState(null)
  const [currentView, setCurrentView] = useState('board') // 'board' or 'dashboard'

  useEffect(() => {
    fetchFamilyMembers()
    fetchChores()
  }, [])

  const fetchFamilyMembers = async () => {
    const res = await fetch(`${API_URL}/family-members`)
    const data = await res.json()
    setFamilyMembers(data)
  }

  const fetchChores = async () => {
    const url = selectedMember && currentView === 'board'
      ? `${API_URL}/chores?assigned_to=${selectedMember}`
      : `${API_URL}/chores`
    const res = await fetch(url)
    const data = await res.json()
    setChores(data)
  }

  useEffect(() => {
    fetchChores()
  }, [selectedMember, currentView])

  const handleAddChore = async (chore) => {
    await fetch(`${API_URL}/chores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(chore)
    })
    fetchChores()
    setIsModalOpen(false)
  }

  const handleUpdateChore = async (id, updates) => {
    await fetch(`${API_URL}/chores/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    fetchChores()
  }

  const handleDeleteChore = async (id) => {
    await fetch(`${API_URL}/chores/${id}`, { method: 'DELETE' })
    fetchChores()
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="relative rounded-2xl shadow-lg overflow-hidden mb-8 backdrop-blur-sm" style={{ background: 'linear-gradient(135deg, #667EEA 0%, #764BA2 100%)' }}>
          <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
          <div className="relative p-6 md:py-8 md:px-8">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                  <span className="inline-block" style={{ transform: 'rotate(-5deg)' }}>🏡</span>
                  Family Chore Board
                </h1>
                <p className="text-sm text-white/80 mt-1">Manage household tasks together</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentView(currentView === 'board' ? 'dashboard' : 'board')}
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-xl font-medium transition-all text-sm hover:shadow-lg border border-white/30"
                >
                  {currentView === 'board' ? (
                    <>📊 Dashboard</>
                  ) : (
                    <>📋 Board</>
                  )}
                </button>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-2 bg-white hover:bg-gray-50 text-purple-700 px-4 py-2 rounded-xl font-medium shadow-md hover:shadow-lg transition-all text-sm"
                >
                  <span className="text-lg">+</span> Add Chore
                </button>
              </div>
            </div>
          </div>
        </div>

        {currentView === 'board' ? (
          <>
            <FamilyMemberFilter
              members={familyMembers}
              selectedMember={selectedMember}
              onSelectMember={setSelectedMember}
            />

            <BoardView
              chores={chores}
              familyMembers={familyMembers}
              onUpdateChore={handleUpdateChore}
              onDeleteChore={handleDeleteChore}
            />
          </>
        ) : (
          <Dashboard
            chores={chores}
            familyMembers={familyMembers}
          />
        )}

        {isModalOpen && (
          <AddChoreModal
            familyMembers={familyMembers}
            onClose={() => setIsModalOpen(false)}
            onSubmit={handleAddChore}
          />
        )}
      </div>
    </div>
  )
}

export default App
