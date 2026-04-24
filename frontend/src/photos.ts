import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';

const PHOTO_DIR = FileSystem.documentDirectory + 'patient-photos/';

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(PHOTO_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(PHOTO_DIR, { intermediates: true });
  }
}

/**
 * Compresses an image (max 1280px wide, JPEG q=0.6) and writes it to
 * app document storage. Returns the persistent file URI.
 */
export async function saveCompressedPhoto(srcUri: string, patientId: string): Promise<string> {
  await ensureDir();
  const manipulated = await ImageManipulator.manipulateAsync(
    srcUri,
    [{ resize: { width: 1280 } }],
    { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG }
  );
  const ts = Date.now();
  const rand = Math.floor(Math.random() * 1e6);
  const destUri = `${PHOTO_DIR}${patientId}_${ts}_${rand}.jpg`;
  await FileSystem.moveAsync({ from: manipulated.uri, to: destUri });
  return destUri;
}

export async function deletePhoto(uri: string): Promise<void> {
  try {
    if (uri && uri.startsWith('file://')) {
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
    }
  } catch {
    /* ignore */
  }
}

/** Reads a file URI and returns a data:image/jpeg;base64 data URI (for PDFs, etc.) */
export async function photoToDataUri(uri: string): Promise<string | null> {
  try {
    if (!uri) return null;
    if (uri.startsWith('data:')) return uri;
    const b64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return `data:image/jpeg;base64,${b64}`;
  } catch {
    return null;
  }
}
