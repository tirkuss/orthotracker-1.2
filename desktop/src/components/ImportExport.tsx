import React, { useState } from 'react';
import { Download, Upload, AlertTriangle, ArrowLeft, CheckCircle2, X } from 'lucide-react';
import { usePatientStore } from '../lib/store';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ImportExportProps {
  onBack: () => void;
}

export const ImportExport: React.FC<ImportExportProps> = ({ onBack }) => {
  const { patients, replaceAll } = usePatientStore();
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const handleExport = async () => {
    try {
      const success = await window.electronAPI.exportData(patients, 'OrthoTracker_Backup.json');
      if (success) {
        setStatus({ type: 'success', message: 'Backup exported successfully.' });
      }
    } catch (e) {
      setStatus({ type: 'error', message: 'Failed to export backup.' });
    }
  };

  const handleImport = async () => {
    if (!confirm('Importing will overwrite all current patient data. This cannot be undone. Proceed?')) {
      return;
    }

    try {
      const importedData = await window.electronAPI.importData();
      if (importedData && Array.isArray(importedData)) {
        await replaceAll(importedData);
        setStatus({ type: 'success', message: `Successfully imported ${importedData.length} patients.` });
      } else if (importedData) {
        setStatus({ type: 'error', message: 'Invalid backup file format.' });
      }
    } catch (e) {
      setStatus({ type: 'error', message: 'Failed to import backup.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex items-center gap-6 mb-12">
        <button onClick={onBack} className="p-4 bg-background-secondary rounded-2xl hover:bg-background-tertiary transition-all active:scale-95">
          <ArrowLeft size={24} />
        </button>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-text-tertiary mb-2">DATA MANAGEMENT</p>
          <h1 className="text-4xl font-heading font-bold text-text-primary tracking-tight">Import / Export</h1>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <button
          onClick={handleExport}
          className="group bg-white p-10 rounded-[2.5rem] border border-borders-default shadow-soft hover:border-accents-primary hover:shadow-floating transition-all text-left"
        >
          <div className="w-16 h-16 bg-accents-primary_light rounded-2xl flex items-center justify-center text-accents-primary mb-8 group-hover:scale-110 transition-transform">
            <Download size={32} />
          </div>
          <h2 className="text-2xl font-heading font-bold text-text-primary mb-3">Export Backup</h2>
          <p className="text-text-secondary leading-relaxed">
            Save all patient records, clinical history, and media paths to a JSON file. This is recommended for regular data safety.
          </p>
        </button>

        <button
          onClick={handleImport}
          className="group bg-white p-10 rounded-[2.5rem] border border-borders-default shadow-soft hover:border-accents-destructive hover:shadow-floating transition-all text-left"
        >
          <div className="w-16 h-16 bg-destructive_light rounded-2xl flex items-center justify-center text-accents-destructive mb-8 group-hover:scale-110 transition-transform">
            <Upload size={32} />
          </div>
          <h2 className="text-2xl font-heading font-bold text-text-primary mb-3">Import Backup</h2>
          <p className="text-text-secondary leading-relaxed">
            Restore data from a previously exported JSON file. <span className="text-accents-destructive font-bold underline">Warning:</span> This will overwrite all existing records on this device.
          </p>
        </button>
      </div>

      <div className="mt-12 bg-background-secondary p-8 rounded-[2rem] border border-borders-default flex gap-6 items-start">
        <div className="p-3 bg-white rounded-xl text-accents-warning shadow-soft">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h3 className="font-bold text-text-primary mb-2">A Note on Photos</h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            The backup file contains paths to your patient photos. If you move the application data or change computers, make sure to also transfer the <code className="bg-white px-2 py-0.5 rounded border border-borders-default text-text-primary">patient-photos</code> folder to the corresponding location on the new device.
          </p>
        </div>
      </div>

      {status && (
        <div className={cn(
          "mt-8 p-6 rounded-2xl border flex items-center gap-4 animate-in fade-in slide-in-from-top-2",
          status.type === 'success' ? "bg-accents-primary_light border-accents-primary text-accents-primary" : "bg-destructive_light border-accents-destructive text-accents-destructive"
        )}>
          {status.type === 'success' ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />}
          <p className="font-bold">{status.message}</p>
          <button onClick={() => setStatus(null)} className="ml-auto p-1 hover:bg-white/20 rounded-full"><X size={16}/></button>
        </div>
      )}
    </div>
  );
};
