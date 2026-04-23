import AsyncStorage from '@react-native-async-storage/async-storage';
import { Patient } from './types';

const PATIENTS_KEY = '@ortho_tracker/patients_v1';

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export async function getAllPatients(): Promise<Patient[]> {
  try {
    const raw = await AsyncStorage.getItem(PATIENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Patient[];
  } catch (e) {
    console.warn('getAllPatients error', e);
    return [];
  }
}

export async function savePatients(patients: Patient[]): Promise<void> {
  await AsyncStorage.setItem(PATIENTS_KEY, JSON.stringify(patients));
}

export async function getPatient(id: string): Promise<Patient | null> {
  const list = await getAllPatients();
  return list.find((p) => p.id === id) ?? null;
}

export async function upsertPatient(p: Patient): Promise<Patient> {
  const list = await getAllPatients();
  const idx = list.findIndex((x) => x.id === p.id);
  if (idx >= 0) list[idx] = p;
  else list.unshift(p);
  await savePatients(list);
  return p;
}

export async function deletePatient(id: string): Promise<void> {
  const list = await getAllPatients();
  const next = list.filter((x) => x.id !== id);
  await savePatients(next);
}

export function createEmptyPatient(): Patient {
  const now = new Date().toISOString();
  return {
    id: uid(),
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

export function newReviewId(): string {
  return uid();
}

export function newEditLogId(): string {
  return uid();
}
