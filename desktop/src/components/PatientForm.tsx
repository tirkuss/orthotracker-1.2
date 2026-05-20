import React, { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Check, Camera, Image as ImageIcon, X, Calendar } from 'lucide-react';
import { usePatientStore } from '../lib/store';
import { makeEmptyPatient, savePhoto, getPhotoUrl } from '../lib/storage';
import { Patient, EditLogEntry } from '../lib/types';

interface PatientFormProps {
  patientId?: string;
  onClose: () => void;
  onSaved: (id: string) => void;
}

export const PatientForm: React.FC<PatientFormProps> = ({ patientId, onClose, onSaved }) => {
  const { addPatient, updatePatient, getById } = usePatientStore();
  const isEdit = !!patientId;
  const existingPatient = patientId ? getById(patientId) : null;

  const [name, setName] = useState(existingPatient?.name || '');
  const [phone, setPhone] = useState(existingPatient?.phone || '');
  const [address, setAddress] = useState(existingPatient?.address || '');
  const [clinic, setClinic] = useState(existingPatient?.clinic || '');
  const [complaint, setComplaint] = useState(existingPatient?.complaint || '');
  const [treatmentPlan, setTreatmentPlan] = useState(existingPatient?.treatmentPlan || '');
  const [startDate, setStartDate] = useState(existingPatient?.startDate || new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(existingPatient?.notes || '');
  const [photos, setPhotos] = useState<string[]>(existingPatient?.photos || []);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [tempId] = useState(() => existingPatient?.id || makeEmptyPatient().id);

  useEffect(() => {
    const loadPhotoUrls = async () => {
      const urls: Record<string, string> = {};
      for (const path of photos) {
        urls[path] = await getPhotoUrl(path);
      }
      setPhotoUrls(urls);
    };
    loadPhotoUrls();
  }, [photos]);

  const isDirty = useMemo(() => {
    if (!isEdit) {
      return !!name.trim() || !!phone.trim() || !!address.trim() || !!clinic.trim() || !!complaint.trim() || !!treatmentPlan.trim() || !!notes.trim() || photos.length > 0;
    }
    return (
      name !== (existingPatient?.name || '') ||
      phone !== (existingPatient?.phone || '') ||
      address !== (existingPatient?.address || '') ||
      clinic !== (existingPatient?.clinic || '') ||
      complaint !== (existingPatient?.complaint || '') ||
      treatmentPlan !== (existingPatient?.treatmentPlan || '') ||
      startDate !== (existingPatient?.startDate || '') ||
      notes !== (existingPatient?.notes || '') ||
      photos.length !== (existingPatient?.photos?.length || 0)
    );
  }, [name, phone, address, clinic, complaint, treatmentPlan, startDate, notes, photos, isEdit, existingPatient]);

  const handleBack = () => {
    if (isDirty) {
      if (confirm('Discard unsaved changes?')) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  const handleAddPhoto = async () => {
    const photoPath = await savePhoto(tempId);
    if (photoPath) {
      setPhotos((prev) => [...prev, photoPath]);
    }
  };

  const removePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Patient name is required');
      return;
    }

    setSaving(true);
    try {
      const edits: EditLogEntry[] = [];
      const timestamp = new Date().toISOString();

      if (isEdit && existingPatient) {
        const fields: (keyof Patient)[] = ['name', 'phone', 'address', 'clinic', 'complaint', 'treatmentPlan', 'startDate', 'notes'];
        fields.forEach(field => {
          const oldValue = String(existingPatient[field] || '');
          let newValue = '';
          if (field === 'name') newValue = name.trim();
          else if (field === 'phone') newValue = phone.trim();
          else if (field === 'address') newValue = address.trim();
          else if (field === 'clinic') newValue = clinic.trim();
          else if (field === 'complaint') newValue = complaint.trim();
          else if (field === 'treatmentPlan') newValue = treatmentPlan.trim();
          else if (field === 'startDate') newValue = startDate;
          else if (field === 'notes') newValue = notes.trim();

          if (oldValue !== newValue) {
            edits.push({
              id: `${Date.now()}-${field}`,
              timestamp,
              field,
              oldValue,
              newValue
            });
          }
        });
      }

      const patientData: Patient = {
        ...(existingPatient || makeEmptyPatient()),
        id: tempId,
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        clinic: clinic.trim(),
        complaint: complaint.trim(),
        treatmentPlan: treatmentPlan.trim(),
        startDate,
        notes: notes.trim(),
        photos,
        updatedAt: timestamp,
      };

      if (isEdit) {
        await updatePatient(patientData, edits);
      } else {
        await addPatient(patientData);
      }
      onSaved(tempId);
    } catch (e) {
      console.error(e);
      alert('Failed to save patient');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 animate-in slide-in-from-right-4 duration-500">
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-6">
          <button onClick={handleBack} className="p-4 bg-background-secondary rounded-2xl hover:bg-background-tertiary transition-all active:scale-95">
            <ArrowLeft size={24} />
          </button>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-text-tertiary mb-2">{isEdit ? 'EDIT PROFILE' : 'NEW PATIENT'}</p>
            <h1 className="text-4xl font-heading font-bold text-text-primary tracking-tight">{isEdit ? 'Edit Patient' : 'Add Patient'}</h1>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-3 bg-accents-primary text-white px-8 py-4 rounded-2xl font-bold hover:bg-accents-primary_hover shadow-soft active:scale-95 transition-all disabled:opacity-50"
        >
          {saving ? 'Saving...' : (
            <>
              <Check size={20} />
              <span>Save Patient</span>
            </>
          )}
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <section className="space-y-8">
          <div>
            <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-accents-primary mb-6">PERSONAL INFO</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Full name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full bg-white border border-borders-default rounded-2xl px-5 py-4 text-lg focus:border-accents-primary outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98000 00000"
                  className="w-full bg-white border border-borders-default rounded-2xl px-5 py-4 text-lg focus:border-accents-primary outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Address</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City"
                  rows={3}
                  className="w-full bg-white border border-borders-default rounded-2xl px-5 py-4 text-lg focus:border-accents-primary outline-none transition-all resize-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Clinic</label>
                <input
                  type="text"
                  value={clinic}
                  onChange={(e) => setClinic(e.target.value)}
                  placeholder="Clinic name / branch"
                  className="w-full bg-white border border-borders-default rounded-2xl px-5 py-4 text-lg focus:border-accents-primary outline-none transition-all"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <div>
            <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-accents-primary mb-6">CLINICAL INFO</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Chief complaint</label>
                <textarea
                  value={complaint}
                  onChange={(e) => setComplaint(e.target.value)}
                  placeholder="e.g. Crowded upper teeth"
                  rows={2}
                  className="w-full bg-white border border-borders-default rounded-2xl px-5 py-4 text-lg focus:border-accents-primary outline-none transition-all resize-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Treatment plan</label>
                <textarea
                  value={treatmentPlan}
                  onChange={(e) => setTreatmentPlan(e.target.value)}
                  placeholder="Braces 18mo, extractions 14/24..."
                  rows={2}
                  className="w-full bg-white border border-borders-default rounded-2xl px-5 py-4 text-lg focus:border-accents-primary outline-none transition-all resize-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Start date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white border border-borders-default rounded-2xl px-5 py-4 text-lg focus:border-accents-primary outline-none transition-all"
                  />
                  <Calendar className="absolute right-5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" size={20} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Clinical notes, allergies, etc."
                  rows={3}
                  className="w-full bg-white border border-borders-default rounded-2xl px-5 py-4 text-lg focus:border-accents-primary outline-none transition-all resize-none"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="md:col-span-2 space-y-8">
          <div>
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-accents-primary">INITIAL PHOTOS</h2>
              <span className="text-sm font-medium text-text-tertiary">{photos.length}/20</span>
            </div>

            <div className="flex flex-wrap gap-4">
              {photos.map((path, idx) => (
                <div key={path} className="relative group w-32 h-32">
                  <img
                    src={photoUrls[path]}
                    alt="Patient"
                    className="w-full h-full object-cover rounded-2xl border border-borders-default shadow-soft"
                  />
                  <button
                    onClick={() => removePhoto(idx)}
                    className="absolute -top-2 -right-2 bg-text-primary text-white p-1 rounded-full shadow-floating opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}

              {photos.length < 20 && (
                <button
                  onClick={handleAddPhoto}
                  className="w-32 h-32 rounded-2xl border-2 border-dashed border-borders-default bg-background-secondary flex flex-col items-center justify-center gap-2 text-text-tertiary hover:border-accents-primary hover:text-accents-primary hover:bg-white transition-all"
                >
                  <Camera size={28} />
                  <span className="text-xs font-bold uppercase tracking-wider">Add Photo</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
