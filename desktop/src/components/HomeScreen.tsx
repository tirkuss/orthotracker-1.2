import React, { useMemo, useState, useEffect } from 'react';
import { Plus, Search, Info, ChevronRight } from 'lucide-react';
import { usePatientStore } from '../lib/store';
import { Patient } from '../lib/types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HomeScreenProps {
  onAddPatient: () => void;
  onViewPatient: (id: string) => void;
  onViewAbout: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onAddPatient, onViewPatient, onViewAbout }) => {
  const { patients, hydrate, hydrated } = usePatientStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => p.name.toLowerCase().includes(q));
  }, [patients, query]);

  const initials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() ?? '')
      .join('') || '?';

  const lastVisitText = (p: Patient) => {
    if (p.reviews?.length) {
      const last = [...p.reviews].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
      return `Last visit · ${last.date}`;
    }
    return `Started · ${p.startDate}`;
  };

  return (
    <div className="max-w-5xl mx-auto p-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end mb-12">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-text-tertiary mb-2">ORTHODONTIC</p>
          <h1 className="text-5xl font-heading font-bold text-text-primary tracking-tight">Patient Tracker</h1>
        </div>
        <div className="flex gap-4">
          <button
            onClick={onViewAbout}
            className="p-4 bg-background-secondary rounded-2xl hover:bg-background-tertiary transition-all active:scale-95"
            title="About OrthoTracker"
          >
            <Info size={24} className="text-text-primary" />
          </button>
        </div>
      </header>

      <div className="sticky top-0 z-10 bg-background-primary/80 backdrop-blur-md py-4 -mx-4 px-4 mb-8">
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-tertiary group-focus-within:text-accents-primary transition-colors" size={22} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patients by name..."
            className="w-full bg-background-secondary border-2 border-transparent rounded-2xl py-5 pl-14 pr-6 text-xl focus:border-accents-primary focus:bg-white shadow-soft outline-none transition-all"
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-baseline mb-6">
          <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-text-secondary">ALL PATIENTS</h2>
          <span className="text-sm text-text-tertiary">{filtered.length} total</span>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white p-24 rounded-[2rem] border border-borders-default shadow-soft flex flex-col items-center justify-center text-center">
             <div className="w-24 h-24 bg-background-secondary rounded-3xl flex items-center justify-center mb-8">
               <Search size={48} className="text-text-tertiary" />
             </div>
             <h2 className="text-3xl font-heading font-bold text-text-primary mb-3">No patients found</h2>
             <p className="text-text-secondary text-lg max-w-md leading-relaxed">
               {query ? `We couldn't find any patients matching "${query}".` : "Start by adding your first orthodontic patient to track their clinical progress."}
             </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map((patient) => (
              <button
                key={patient.id}
                onClick={() => onViewPatient(patient.id)}
                className="group bg-white p-5 rounded-2xl border border-borders-default flex items-center justify-between hover:border-accents-primary hover:shadow-floating transition-all text-left"
              >
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-accents-primary_light rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform">
                    <span className="text-accents-primary font-bold text-lg">{initials(patient.name)}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-text-primary mb-1">{patient.name}</h3>
                    <p className="text-text-tertiary text-sm">{lastVisitText(patient)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full bg-accents-primary" />
                  <ChevronRight size={24} className="text-text-tertiary group-hover:text-accents-primary group-hover:translate-x-1 transition-all" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={onAddPatient}
        className="fixed bottom-12 right-12 w-20 h-20 bg-text-primary text-white rounded-full flex items-center justify-center shadow-floating hover:scale-110 active:scale-90 transition-all z-20 group"
        aria-label="Add new patient"
      >
        <Plus size={40} className="group-hover:rotate-90 transition-transform duration-300" />
      </button>
    </div>
  );
};
