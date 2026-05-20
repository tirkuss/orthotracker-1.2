export interface IElectronAPI {
  readPatients: () => Promise<any[]>;
  writePatients: (patients: any[]) => Promise<void>;
  selectAndSavePhoto: (patientId: string) => Promise<string | null>;
  getPhotoUrl: (filePath: string) => Promise<string>;
  deletePhoto: (filePath: string) => Promise<void>;
  exportData: (data: any, fileName: string) => Promise<boolean>;
  importData: () => Promise<any | null>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
