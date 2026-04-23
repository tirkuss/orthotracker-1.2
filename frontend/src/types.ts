export interface EditLogEntry {
  id: string;
  timestamp: string; // ISO
  field: string;
  oldValue: string;
  newValue: string;
}

export interface ReviewAppointment {
  id: string;
  date: string; // ISO yyyy-mm-dd
  workDone: string;
  notes: string;
  photos: string[]; // base64 data URIs
  createdAt: string;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  address: string;
  clinic: string;
  complaint: string;
  treatmentPlan: string;
  startDate: string; // ISO yyyy-mm-dd
  notes: string;
  photos: string[]; // base64 data URIs
  reviews: ReviewAppointment[];
  editHistory: EditLogEntry[];
  createdAt: string;
  updatedAt: string;
}
