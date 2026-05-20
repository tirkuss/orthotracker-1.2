import { Patient } from './types';

export function newId(): string {
  return `${Date.now()}-${Math.floor(Math.random() * 1_000_000).toString(36)}`;
}

export async function readAllPatients(): Promise<Patient[]> {
  return await window.electronAPI.readPatients();
}

export async function writeAllPatients(patients: Patient[]): Promise<void> {
  await window.electronAPI.writePatients(patients);
}

export function makeEmptyPatient(): Patient {
  const now = new Date().toISOString();
  return {
    id: newId(),
    name: '',
    phone: '',
    address: '',
    clinic: '',
    complaint: '',
    treatmentPlan: '',
    startDate: now.slice(0, 10),
    notes: '',
    photos: [],
    reviews: [],
    editHistory: [],
    createdAt: now,
    updatedAt: now,
  };
}

export async function savePhoto(patientId: string): Promise<string | null> {
  return await window.electronAPI.selectAndSavePhoto(patientId);
}

export async function deletePhoto(filePath: string): Promise<void> {
  await window.electronAPI.deletePhoto(filePath);
}

export async function getPhotoUrl(filePath: string): Promise<string> {
  return await window.electronAPI.getPhotoUrl(filePath);
}
