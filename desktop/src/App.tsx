import React, { useState, useEffect } from 'react'
import { HomeScreen } from './components/HomeScreen'
import { PatientForm } from './components/PatientForm'
import { PatientProfile } from './components/PatientProfile'
import { ImportExport } from './components/ImportExport'
import { usePatientStore } from './lib/store'

function App() {
  const [view, setView] = useState<'home' | 'add' | 'profile' | 'about' | 'edit' | 'import-export'>('home')
  const [activePatientId, setActivePatientId] = useState<string | null>(null)
  const { hydrate } = usePatientStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const handleViewPatient = (id: string) => {
    setActivePatientId(id)
    setView('profile')
  }

  const handleAddPatient = () => {
    setView('add')
  }

  const handleEditPatient = (id: string) => {
    setActivePatientId(id)
    setView('edit')
  }

  const handleViewAbout = () => {
    setView('about')
  }

  const handleGoHome = () => {
    setView('home')
    setActivePatientId(null)
  }

  const handlePatientSaved = (id: string) => {
    setActivePatientId(id)
    setView('profile')
  }

  const handleViewImportExport = () => {
    setView('import-export')
  }

  return (
    <div className="min-h-screen bg-background-primary overflow-y-auto">
      {view === 'home' && (
        <HomeScreen
          onAddPatient={handleAddPatient}
          onViewPatient={handleViewPatient}
          onViewAbout={handleViewAbout}
        />
      )}

      {(view === 'add' || view === 'edit') && (
        <PatientForm
          patientId={view === 'edit' ? activePatientId || undefined : undefined}
          onClose={view === 'edit' ? () => setView('profile') : handleGoHome}
          onSaved={handlePatientSaved}
        />
      )}

      {view === 'profile' && activePatientId && (
        <PatientProfile
          patientId={activePatientId}
          onBack={handleGoHome}
          onEdit={handleEditPatient}
        />
      )}

      {view === 'import-export' && (
        <ImportExport onBack={handleGoHome} />
      )}

      {view === 'about' && (
        <div className="max-w-3xl mx-auto p-8 animate-in slide-in-from-bottom-4 duration-500">
          <header className="flex items-center gap-6 mb-12">
            <button
              onClick={handleGoHome}
              className="p-4 bg-background-secondary rounded-2xl hover:bg-background-tertiary transition-all active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] font-bold text-text-tertiary mb-2">ORTHOTRACKER</p>
              <h1 className="text-4xl font-heading font-bold text-text-primary">About</h1>
            </div>
          </header>

          <div className="bg-white p-10 rounded-[2.5rem] border border-borders-default shadow-soft">
            <div className="aspect-[21/9] rounded-3xl overflow-hidden mb-10 relative bg-background-secondary flex items-center justify-center">
              <span className="text-text-tertiary font-heading font-bold text-2xl">OrthoTracker Desktop</span>
            </div>

            <div className="space-y-8 max-w-2xl">
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-accents-primary mb-3">CREATOR & CREDITS</h3>
                <p className="text-2xl font-heading font-semibold text-text-primary leading-tight">
                  Built with Emergent. Clinical concept & product direction by <span className="text-accents-primary">Dr. Sukrit</span>.
                </p>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-accents-primary mb-3">CORE PHILOSOPHY</h3>
                <p className="text-lg text-text-secondary leading-relaxed">
                  A fully offline, privacy-first tracker designed for orthodontists who want a fast, frictionless way to record patient information, photograph progress, and generate shareable visit reports from the operatory.
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={handleViewImportExport}
                  className="flex-1 py-4 bg-background-secondary rounded-2xl font-bold text-text-primary hover:bg-background-tertiary transition-all"
                >
                  Import / Export Data
                </button>
              </div>

              <div className="pt-8 border-t border-borders-default flex justify-between items-center">
                <span className="text-text-tertiary font-medium">Version 1.3.0 (Desktop)</span>
                <span className="text-text-tertiary">© 2024 OrthoTracker</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
