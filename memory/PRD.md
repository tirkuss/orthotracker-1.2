# Orthodontic Patient Tracker — Product Requirements Document

## Overview
A fully offline, privacy-first React Native (Expo Router) mobile app for orthodontists to track patient records, clinical details, photos, review appointments and audit edits. All data is stored locally on the device using AsyncStorage — no backend or internet connection is required.

## Key Features Implemented (v1.0.0)
- **Home**: Patient Tracker hero, autocomplete-suggestion search, scrollable patient list with avatars & "last visit" meta, Import/Export + About quick cards, Add Patient FAB, empty state with clinical hero image.
- **Add Patient**: Form with name, phone, address, clinic, chief complaint, treatment plan, start date (native date picker), notes and multiple photos via gallery or camera. Confirm-before-discard when leaving with unsaved data. Photos stored as base64 data URIs.
- **Patient Profile**: Sectioned view for Personal, Clinical, Initial Photos, Review Timeline, Edit History. Export-full-profile-as-PDF button (generates HTML → PDF with photos via expo-print → share via expo-sharing). Edit & delete actions in header.
- **Edit Patient**: Pre-filled form, diff detection, automatic edit-history entries (field, old→new, timestamp). Confirm-before-discard.
- **Add Review Appointment**: Date + work done + notes + additional photos. Confirm-before-discard. Appended to patient's review list.
- **Import / Export**: Export all patient records as a single JSON backup (shareable). Import from a JSON file with destructive-replace confirmation.
- **About**: Hero image, credits to **Emergent** and **Dr. Sukrit**, privacy statement, version, link to emergent.sh.
- **Offline**: No network calls; no backend.

## Tech Stack
- Expo SDK 54 · Expo Router 6 · React Native 0.81
- AsyncStorage for local persistence
- expo-image-picker (gallery + camera), expo-print (PDF), expo-sharing, expo-file-system/legacy (read/write backups), expo-document-picker (import), @react-native-community/datetimepicker

## Companion Artifact
- `/app/MIT_APP_INVENTOR_GUIDE.md` — complete step-by-step beginner's guide to building the equivalent app in MIT App Inventor (component design, designer layout, blocks logic & textual block visualisation).

## Next Enhancements (optional)
- Encrypted backup with password.
- Cloud sync (optional, opt-in).
- Multi-device handoff via QR-based JSON transfer.
