# Orthodontic Patient Tracker — PRD (v1.1)

## Overview
Fully offline React Native (Expo Router) mobile app for orthodontists. Local-first — no backend. All data is stored on-device via AsyncStorage + FileSystem.

## What changed in v1.1 (post-user-test bug fix)
Root causes addressed:
1. **Typing reset** — removed inline `Field` component (was remounting TextInput on every keystroke). Inputs are now stable, each with its own `useState`.
2. **Data loss / overwrite** — introduced a **Zustand store** with a safe-merge write pattern: every mutation re-reads disk, mutates the latest list, writes back. No more racey "set whole list from stale state".
3. **7+ photo crashes** — photos no longer stored as base64 in AsyncStorage. Saved as **compressed JPEG files** (max 1280 px wide, q=0.6) under `FileSystem.documentDirectory/patient-photos/`. Only **file paths** are stored in AsyncStorage, keeping the JSON tiny.
4. **11+ photos saving fails** — same fix removes the ~2 MB AsyncStorage limit. Enforced a **`MAX_PHOTOS_PER_PATIENT = 20`** and **`MAX_PHOTOS_PER_REVIEW = 15`** ceiling in UI.
5. **No persistence / merge logic** — Zustand store's `addPatient`, `updatePatient`, `addReview`, `deletePatientById`, `replaceAll` all go through the safe-merge helper.
6. **Tightly coupled state** — single source of truth via Zustand; screens subscribe with selectors. 
7. **Unique IDs** — `Date.now()-<random36>` (timestamp based, monotonic).
8. **PDF** — clinic-ready layout, filename = `<name-slug>-<address-slug>.pdf`, reads every stored photo file into base64 data URI for inline embedding.
9. **Image compression** — via **expo-image-manipulator** (resize 1280w + 0.6 q JPEG) before saving to disk.

## File structure
```
/app/frontend/
├─ app/
│  ├─ _layout.tsx              Root Stack + store hydrate on mount
│  ├─ index.tsx                Home (search, list, quick cards, FAB)
│  ├─ add-patient.tsx          Form (stable inputs, path-based photos, compression)
│  ├─ about.tsx                Credits (Emergent, Dr. Sukrit)
│  ├─ import-export.tsx        JSON backup/restore (photos inlined as base64 in the backup)
│  └─ patient/
│     ├─ [id].tsx              Profile (Export PDF, delete, reviews timeline, edit log)
│     ├─ edit/[id].tsx         Edit + automatic edit-history log
│     └─ review/[id].tsx       Add review appointment with photos
├─ src/
│  ├─ types.ts                 Patient, Review, EditLog, MAX_PHOTOS_* constants
│  ├─ storage.ts               Raw AsyncStorage read/write + newId()
│  ├─ photos.ts                saveCompressedPhoto / deletePhoto / photoToDataUri
│  ├─ pdf.ts                   Clinic-ready HTML → PDF export, filename from name+address
│  └─ store.ts                 Zustand store (single source of truth)
├─ eas.json                    EAS Build config (preview = APK, production = AAB)
└─ app.json                    OrthoTracker · com.drsukrit.orthotracker · permissions
```

## Checklist (v1.1)
- ✅ Stable TextInput (no keystroke resets)
- ✅ No overwrite — safe storage merge
- ✅ Image compression before save
- ✅ Max image limit enforced (20 / 15)
- ✅ Timestamp-based unique IDs
- ✅ Zustand-based architecture
- ✅ PDF includes all images (read from disk paths → base64)
- ✅ PDF filename = patient-name-address.pdf
- ✅ Clinic-ready PDF layout
- ✅ Path-based photo storage + orphan cleanup on delete

## Companion artifacts
- `/app/MIT_APP_INVENTOR_GUIDE.md` — MIT App Inventor textual walkthrough.
- `/app/APK_BUILD_GUIDE.md` — Step-by-step EAS Build instructions.
