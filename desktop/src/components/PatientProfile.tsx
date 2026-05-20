import React, { useState, useEffect } from 'react';
import { ArrowLeft, Edit2, Download, Calendar, Phone, MapPin, Building2, Plus, X, History, Camera } from 'lucide-react';
import { usePatientStore } from '../lib/store';
import { getPhotoUrl, savePhoto } from '../lib/storage';
import { Patient, ReviewAppointment } from '../lib/types';

interface PatientProfileProps {
  patientId: string;
  onBack: () => void;
  onEdit: (id: string) => void;
}

export const PatientProfile: React.FC<PatientProfileProps> = ({ patientId, onBack, onEdit }) => {
  const { getById, addReview, deletePatientById } = usePatientStore();
  const patient = getById(patientId);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [isAddingReview, setIsAddingReview] = useState(false);

  // New review state
  const [workDone, setWorkDone] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewDate, setReviewDate] = useState(new Date().toISOString().slice(0, 10));
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([]);
  const [isSavingReview, setIsSavingReview] = useState(false);

  useEffect(() => {
    const loadPhotoUrls = async () => {
      if (!patient) return;
      const urls: Record<string, string> = {};

      // Load initial photos
      for (const path of patient.photos) {
        if (!urls[path]) urls[path] = await getPhotoUrl(path);
      }

      // Load review photos
      for (const review of patient.reviews) {
        for (const path of review.photos) {
          if (!urls[path]) urls[path] = await getPhotoUrl(path);
        }
      }

      setPhotoUrls(urls);
    };
    loadPhotoUrls();
  }, [patient]);

  if (!patient) return <div>Patient not found</div>;

  const handleAddReviewPhoto = async () => {
    const photoPath = await savePhoto(patient.id);
    if (photoPath) {
      setReviewPhotos(prev => [...prev, photoPath]);
      const url = await getPhotoUrl(photoPath);
      setPhotoUrls(prev => ({ ...prev, [photoPath]: url }));
    }
  };

  const handleSaveReview = async () => {
    if (!workDone.trim()) {
      alert('Work done is required');
      return;
    }
    setIsSavingReview(true);
    try {
      const review: ReviewAppointment = {
        id: `${Date.now()}`,
        date: reviewDate,
        workDone: workDone.trim(),
        notes: reviewNotes.trim(),
        photos: reviewPhotos,
        createdAt: new Date().toISOString()
      };
      await addReview(patient.id, review);
      setIsAddingReview(false);
      setWorkDone('');
      setReviewNotes('');
      setReviewPhotos([]);
    } catch (e) {
      alert('Failed to save review');
    } finally {
      setIsSavingReview(false);
    }
  };

  const handleExport = async () => {
    const report = `
ORTHODONTIC PATIENT REPORT
==========================
Name: ${patient.name}
Phone: ${patient.phone}
Address: ${patient.address}
Clinic: ${patient.clinic}
Start Date: ${patient.startDate}

CLINICAL INFO
-------------
Chief Complaint: ${patient.complaint}
Treatment Plan: ${patient.treatmentPlan}
Notes: ${patient.notes}

VISIT HISTORY
-------------
${patient.reviews.map(r => `
Date: ${r.date}
Work Done: ${r.workDone}
Notes: ${r.notes}
`).join('\n')}
    `;

    const fileName = `${patient.name.replace(/\s+/g, '_')}_Report.json`;
    await window.electronAPI.exportData(patient, fileName);
  };

  return (
    <div className="max-w-5xl mx-auto p-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-4 bg-background-secondary rounded-2xl hover:bg-background-tertiary transition-all active:scale-95">
            <ArrowLeft size={24} />
          </button>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-text-tertiary mb-2">PATIENT PROFILE</p>
            <h1 className="text-4xl font-heading font-bold text-text-primary tracking-tight">{patient.name}</h1>
          </div>
        </div>
        <div className="flex gap-4">
          <button onClick={handleExport} className="flex items-center gap-2 p-4 bg-background-secondary rounded-2xl hover:bg-background-tertiary transition-all active:scale-95 text-text-primary font-bold">
            <Download size={20} />
            <span>Export</span>
          </button>
          <button onClick={() => onEdit(patient.id)} className="flex items-center gap-2 p-4 bg-text-primary rounded-2xl hover:bg-black transition-all active:scale-95 text-white font-bold shadow-soft">
            <Edit2 size={20} />
            <span>Edit Profile</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Quick Info Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-borders-default shadow-soft flex items-center gap-4">
              <div className="w-12 h-12 bg-background-secondary rounded-2xl flex items-center justify-center text-accents-primary">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold text-text-tertiary">PHONE</p>
                <p className="font-bold text-text-primary">{patient.phone || '—'}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-borders-default shadow-soft flex items-center gap-4">
              <div className="w-12 h-12 bg-background-secondary rounded-2xl flex items-center justify-center text-accents-primary">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold text-text-tertiary">STARTED</p>
                <p className="font-bold text-text-primary">{patient.startDate}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-borders-default shadow-soft flex items-center gap-4">
              <div className="w-12 h-12 bg-background-secondary rounded-2xl flex items-center justify-center text-accents-primary">
                <Building2 size={20} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold text-text-tertiary">CLINIC</p>
                <p className="font-bold text-text-primary">{patient.clinic || '—'}</p>
              </div>
            </div>
          </div>

          {/* Clinical Details */}
          <div className="bg-white p-10 rounded-[2.5rem] border border-borders-default shadow-soft space-y-10">
            <section>
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-accents-primary mb-4">CHIEF COMPLAINT</h3>
              <p className="text-xl text-text-primary leading-relaxed font-medium">{patient.complaint || 'No complaint recorded.'}</p>
            </section>

            <section>
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-accents-primary mb-4">TREATMENT PLAN</h3>
              <div className="bg-background-primary p-6 rounded-2xl border border-borders-default">
                <p className="text-lg text-text-secondary leading-relaxed">{patient.treatmentPlan || 'No treatment plan recorded.'}</p>
              </div>
            </section>

            {patient.notes && (
              <section>
                <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-accents-primary mb-4">CLINICAL NOTES</h3>
                <p className="text-text-secondary leading-relaxed">{patient.notes}</p>
              </section>
            )}
          </div>

          {/* Review History */}
          <div className="space-y-6">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-text-secondary">VISIT HISTORY</h2>
              <button
                onClick={() => setIsAddingReview(true)}
                className="flex items-center gap-2 text-accents-primary font-bold hover:bg-accents-primary_light px-4 py-2 rounded-xl transition-colors"
              >
                <Plus size={18} />
                <span>Add Review</span>
              </button>
            </div>

            {isAddingReview && (
              <div className="bg-accents-primary_light/30 p-8 rounded-[2rem] border-2 border-dashed border-accents-primary/30 animate-in zoom-in-95 duration-300">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-heading font-bold text-xl text-text-primary">New Review Appointment</h3>
                  <button onClick={() => setIsAddingReview(false)} className="p-2 hover:bg-white rounded-full transition-colors"><X size={20}/></button>
                </div>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-text-secondary ml-1">DATE</label>
                      <input type="date" value={reviewDate} onChange={e => setReviewDate(e.target.value)} className="w-full bg-white border border-borders-default rounded-xl px-4 py-3 outline-none focus:border-accents-primary" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-text-secondary ml-1">WORK DONE</label>
                      <input type="text" value={workDone} onChange={e => setWorkDone(e.target.value)} placeholder="e.g. Upper wire change to 16 Niti" className="w-full bg-white border border-borders-default rounded-xl px-4 py-3 outline-none focus:border-accents-primary" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-text-secondary ml-1">NOTES</label>
                    <textarea value={reviewNotes} onChange={e => setReviewNotes(e.target.value)} rows={2} placeholder="Any observations or instructions..." className="w-full bg-white border border-borders-default rounded-xl px-4 py-3 outline-none focus:border-accents-primary resize-none" />
                  </div>

                  <div className="space-y-4">
                    <label className="text-xs font-bold text-text-secondary ml-1">VISIT PHOTOS</label>
                    <div className="flex flex-wrap gap-3">
                      {reviewPhotos.map((path, idx) => (
                        <div key={path} className="relative w-20 h-20">
                          <img src={photoUrls[path]} className="w-full h-full object-cover rounded-xl border border-borders-default" />
                          <button onClick={() => setReviewPhotos(prev => prev.filter((_, i) => i !== idx))} className="absolute -top-1 -right-1 bg-black text-white p-0.5 rounded-full"><X size={12}/></button>
                        </div>
                      ))}
                      <button onClick={handleAddReviewPhoto} className="w-20 h-20 rounded-xl border-2 border-dashed border-borders-default flex items-center justify-center text-text-tertiary hover:border-accents-primary hover:text-accents-primary transition-all">
                        <Camera size={24} />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleSaveReview}
                    disabled={isSavingReview}
                    className="w-full bg-accents-primary text-white py-4 rounded-xl font-bold hover:bg-accents-primary_hover transition-all"
                  >
                    {isSavingReview ? 'Saving...' : 'Save Review'}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {patient.reviews.length === 0 ? (
                <div className="bg-white p-12 rounded-[2rem] border border-borders-default text-center">
                  <p className="text-text-tertiary">No visit reviews yet.</p>
                </div>
              ) : (
                [...patient.reviews].sort((a, b) => b.date.localeCompare(a.date)).map((review) => (
                  <div key={review.id} className="bg-white p-8 rounded-[2rem] border border-borders-default shadow-soft flex gap-8">
                    <div className="hidden md:flex flex-col items-center">
                      <div className="w-px h-full bg-borders-default" />
                      <div className="w-4 h-4 rounded-full border-4 border-accents-primary bg-white z-10 my-2" />
                      <div className="w-px h-full bg-borders-default" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-accents-primary mb-1">{review.date}</p>
                          <h4 className="text-xl font-bold text-text-primary">{review.workDone}</h4>
                        </div>
                      </div>
                      {review.notes && <p className="text-text-secondary leading-relaxed">{review.notes}</p>}
                      {review.photos.length > 0 && (
                        <div className="flex flex-wrap gap-3 pt-2">
                          {review.photos.map(path => (
                            <img key={path} src={photoUrls[path]} className="w-24 h-24 object-cover rounded-xl border border-borders-default shadow-soft hover:scale-105 transition-transform" />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Photos Sidebar */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-borders-default shadow-soft">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-text-secondary">INITIAL MEDIA</h3>
              <span className="text-xs font-bold text-text-tertiary">{patient.photos.length} photos</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {patient.photos.map((path) => (
                <div key={path} className="aspect-square rounded-2xl overflow-hidden border border-borders-default bg-background-secondary shadow-soft group cursor-pointer">
                  <img src={photoUrls[path]} alt="Clinical" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
              ))}
              {patient.photos.length === 0 && (
                <div className="col-span-2 py-8 flex flex-col items-center justify-center gap-3 bg-background-secondary rounded-2xl text-text-tertiary">
                  <Camera size={24} />
                  <span className="text-xs font-bold uppercase tracking-widest">No Photos</span>
                </div>
              )}
            </div>
          </div>

          {/* Edit Log Sidebar */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-borders-default shadow-soft">
            <div className="flex items-center gap-3 mb-6">
              <History size={18} className="text-text-tertiary" />
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-text-secondary">EDIT HISTORY</h3>
            </div>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {patient.editHistory.length === 0 ? (
                <p className="text-xs text-text-tertiary">No changes recorded yet.</p>
              ) : (
                [...patient.editHistory].reverse().map((log) => (
                  <div key={log.id} className="text-xs border-l-2 border-borders-default pl-4 py-1 space-y-1">
                    <p className="font-bold text-text-primary">{log.field.toUpperCase()}</p>
                    <p className="text-text-tertiary truncate">{log.oldValue || 'None'} → {log.newValue}</p>
                    <p className="text-[10px] text-text-tertiary">{new Date(log.timestamp).toLocaleDateString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
