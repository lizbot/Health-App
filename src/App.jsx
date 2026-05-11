import { useState } from 'react'
import { useHealthData } from './hooks/useHealthData'
import { Header } from './components/Header'
import { Dashboard } from './components/Dashboard'
import { SummaryBar } from './components/SummaryBar'
import { DataImport } from './components/DataImport'
import { ProfileModal } from './components/ProfileModal'
import { RawDataViewer } from './components/RawDataViewer'
import { NextTestsPanel } from './components/NextTestsPanel'
import { getGoal } from './data/testRecommendations'
import { BookOpen, ArrowRight } from 'lucide-react'

export default function App() {
  const {
    users, activeUser, activeId,
    switchUser, addUser, updateActiveUser, removeUser,
    age,
    sources,
    dashboardCards,
    historyFor,
    importSource,
    deleteSource,
    getSource,
  } = useHealthData()

  const [showImport,   setShowImport]   = useState(false)
  const [showProfile,  setShowProfile]  = useState(false)
  const [showNewUser,  setShowNewUser]  = useState(false)
  const [selectedCard, setSelectedCard] = useState(null)

  const goal       = getGoal(activeUser?.goal)
  const hasData    = sources.length > 0
  const hasProfile = activeUser?.firstName?.trim() || activeUser?.birthday

  function handleUpdateActiveUser(fields) {
    updateActiveUser(fields)
  }

  function handleAddUser(fields) {
    addUser(fields)
  }

  function handleEditUser(id) {
    if (id !== activeId) switchUser(id)
    setShowProfile(true)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        users={users}
        activeUser={activeUser}
        onSwitch={switchUser}
        onAddUser={() => setShowNewUser(true)}
        onDeleteUser={removeUser}
        onEditUser={handleEditUser}
        onOpenProfile={() => setShowProfile(true)}
        onOpenImport={() => setShowImport(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        {/* Welcome / empty state */}
        {!hasData && (
          <div className="mb-8 bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-100 rounded-2xl p-8 text-center">
            <div className="text-4xl mb-3">🔬</div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Your health dashboard</h1>
            <p className="text-slate-600 max-w-lg mx-auto mb-6">
              Import lab results from LabCorp, Quest, or any lab portal — as text, CSV, JSON, or PDF.
              Your data stays in your browser; nothing is sent anywhere.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <button
                onClick={() => setShowImport(true)}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Import first results
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowProfile(true)}
                className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50"
              >
                Set up profile & goal
              </button>
            </div>
          </div>
        )}

        {/* Prompt to complete profile if not yet done */}
        {hasData && !hasProfile && (
          <div className="mb-4 flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <span className="text-amber-500 text-lg">👤</span>
            <p className="text-sm text-amber-800 flex-1">
              Add your name and birthday to get age-adjusted reference ranges.
            </p>
            <button
              onClick={() => setShowProfile(true)}
              className="text-sm font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2"
            >
              Set up profile
            </button>
          </div>
        )}

        {/* Goal context bar */}
        {goal && (
          <div className="mb-4 flex items-start gap-3 bg-white border border-slate-100 rounded-xl px-4 py-3">
            <span className="text-2xl flex-shrink-0">{goal.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-semibold text-sm text-slate-800">{goal.name}</span>
                <span className="text-xs text-slate-400">— recommended panel</span>
                {age && (
                  <span className="text-xs text-indigo-500 font-medium">· age-adjusted ranges active</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{goal.notes}</p>
            </div>
            <div className="flex-shrink-0 hidden lg:flex items-start gap-1">
              <BookOpen className="w-3.5 h-3.5 text-slate-300 mt-0.5" />
              <span className="text-xs text-slate-300 italic max-w-xs">{goal.source}</span>
            </div>
          </div>
        )}

        {/* Summary bar */}
        {hasData && goal && (
          <SummaryBar
            cards={dashboardCards}
            recommendedIds={goal.recommended}
          />
        )}

        {/* Next tests panel */}
        {goal && (
          <NextTestsPanel
            cards={dashboardCards}
            goal={goal}
          />
        )}

        {/* Dashboard grid */}
        <Dashboard
          cards={dashboardCards}
          goal={goal}
          historyFor={historyFor}
          onCardClick={setSelectedCard}
        />
      </main>

      {/* Modals */}
      {showImport && (
        <DataImport
          onImport={importSource}
          onClose={() => setShowImport(false)}
        />
      )}

      {showProfile && activeUser && (
        <ProfileModal
          profile={activeUser}
          onUpdate={handleUpdateActiveUser}
          onClose={() => setShowProfile(false)}
        />
      )}

      {showNewUser && (
        <ProfileModal
          isNew
          profile={null}
          onSave={handleAddUser}
          onClose={() => setShowNewUser(false)}
        />
      )}

      {selectedCard && (
        <RawDataViewer
          marker={selectedCard.marker}
          latest={selectedCard.latest}
          status={selectedCard.status}
          history={historyFor(selectedCard.marker.id)}
          getSource={getSource}
          deleteSource={deleteSource}
          onClose={() => setSelectedCard(null)}
        />
      )}
    </div>
  )
}
