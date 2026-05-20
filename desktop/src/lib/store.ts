import { create } from 'zustand';
import { Patient, ReviewAppointment, EditLogEntry } from './types';
import { readAllPatients, writeAllPatients, newId } from './storage';

interface PatientStore {
  patients: Patient[];
  hydrated: boolean;
  hydrate: () => Promise<void>;

  addPatient: (p: Patient) => Promise<Patient>;
  updatePatient: (p: Patient, edits?: EditLogEntry[]) => Promise<Patient>;
  addReview: (patientId: string, review: ReviewAppointment) => Promise<void>;
  updateReview: (patientId: string, reviewId: string, updates: Partial<ReviewAppointment>, edits: EditLogEntry[]) => Promise<void>;
  deleteReview: (patientId: string, reviewId: string) => Promise<void>;
  deletePatientById: (id: string) => Promise<void>;
  replaceAll: (patients: Patient[]) => Promise<void>;
  getById: (id: string) => Patient | undefined;
}

async function mergeWrite(
  mutator: (list: Patient[]) => Patient[]
): Promise<Patient[]> {
  const diskList = await readAllPatients();
  const next = mutator(diskList);
  await writeAllPatients(next);
  return next;
}

export const usePatientStore = create<PatientStore>((set, get) => ({
  patients: [],
  hydrated: false,

  hydrate: async () => {
    const list = await readAllPatients();
    set({ patients: list, hydrated: true });
  },

  addPatient: async (p) => {
    const now = new Date().toISOString();
    const toSave: Patient = { ...p, id: p.id || newId(), createdAt: now, updatedAt: now };
    const next = await mergeWrite((disk) => {
      const exists = disk.some((x) => x.id === toSave.id);
      return exists ? disk.map((x) => (x.id === toSave.id ? toSave : x)) : [toSave, ...disk];
    });
    set({ patients: next });
    return toSave;
  },

  updatePatient: async (p, edits) => {
    const now = new Date().toISOString();
    const next = await mergeWrite((disk) => {
      const idx = disk.findIndex((x) => x.id === p.id);
      const merged: Patient = {
        ...(idx >= 0 ? disk[idx] : p),
        ...p,
        editHistory: edits && edits.length > 0 ? [...(disk[idx]?.editHistory ?? p.editHistory ?? []), ...edits] : p.editHistory,
        updatedAt: now,
      };
      if (idx >= 0) {
        const copy = disk.slice();
        copy[idx] = merged;
        return copy;
      }
      return [merged, ...disk];
    });
    set({ patients: next });
    return p;
  },

  addReview: async (patientId, review) => {
    const now = new Date().toISOString();
    const next = await mergeWrite((disk) => {
      const idx = disk.findIndex((x) => x.id === patientId);
      if (idx < 0) return disk;
      const copy = disk.slice();
      copy[idx] = {
        ...copy[idx],
        reviews: [...copy[idx].reviews, review],
        updatedAt: now,
      };
      return copy;
    });
    set({ patients: next });
  },

  updateReview: async (patientId, reviewId, updates, edits) => {
    const now = new Date().toISOString();
    const next = await mergeWrite((disk) => {
      const idx = disk.findIndex((x) => x.id === patientId);
      if (idx < 0) return disk;
      const p = disk[idx];
      const reviews = p.reviews.map((r) => (r.id === reviewId ? { ...r, ...updates } : r));
      const copy = disk.slice();
      copy[idx] = {
        ...p,
        reviews,
        editHistory: edits.length ? [...p.editHistory, ...edits] : p.editHistory,
        updatedAt: now,
      };
      return copy;
    });
    set({ patients: next });
  },

  deleteReview: async (patientId, reviewId) => {
    const target = get().patients.find((x) => x.id === patientId);
    const review = target?.reviews.find((r) => r.id === reviewId);
    if (review) {
      await Promise.all(review.photos.map((u) => window.electronAPI.deletePhoto(u)));
    }
    const now = new Date().toISOString();
    const next = await mergeWrite((disk) => {
      const idx = disk.findIndex((x) => x.id === patientId);
      if (idx < 0) return disk;
      const copy = disk.slice();
      copy[idx] = {
        ...copy[idx],
        reviews: copy[idx].reviews.filter((r) => r.id !== reviewId),
        updatedAt: now,
      };
      return copy;
    });
    set({ patients: next });
  },

  deletePatientById: async (id) => {
    const target = get().patients.find((x) => x.id === id);
    if (target) {
      await Promise.all(target.photos.map((u) => window.electronAPI.deletePhoto(u)));
      for (const r of target.reviews) {
        await Promise.all(r.photos.map((u) => window.electronAPI.deletePhoto(u)));
      }
    }
    const next = await mergeWrite((disk) => disk.filter((x) => x.id !== id));
    set({ patients: next });
  },

  replaceAll: async (list) => {
    await writeAllPatients(list);
    set({ patients: list });
  },

  getById: (id) => get().patients.find((x) => x.id === id),
}));
