# Orthodontic Patient Tracker — PRD (v1.2)

## What changed in v1.2 (image experience overhaul)

### Photo storage
- **Thumbnails** generated alongside full-res photos. Two files per photo:
  - `<patientId>_<ts>_<rand>.jpg` — full (max 1280 px wide, q=0.6, ~80–150 KB)
  - `<patientId>_<ts>_<rand>_thumb.jpg` — thumbnail (max 240 px wide, q=0.5, ~10–20 KB)
- All grid/list previews load **the thumbnail**; full images only load when the user opens the viewer.
- `deletePhoto()` now removes both full and thumbnail.

### New `PhotoGallery` component (`src/components/PhotoGallery.tsx`)
- Switchable **Grid / List** layout (toggle in the header).
- Grid: dense 3-column thumbnail grid. List: full-width rows with `contentFit="contain"` (preserves aspect ratio — no cropping).
- Uses `expo-image` for built-in caching + 150 ms transition.
- Lazy / virtualised via FlatList.
- Tapping any image opens the **full-screen viewer**.

### Full-screen Image Viewer
- Implemented in-house using `react-native-gesture-handler` + `react-native-reanimated` (already in the project — works on iOS, Android, **and** web).
- Pinch-to-zoom (1×–5×).
- Pan when zoomed.
- Double-tap to toggle 1× ↔ 2.5×.
- Horizontal swipe between images (`ScrollView` with `pagingEnabled`).
- Footer page counter ("3 / 12") + close button.

### Review editing
- New screen `app/patient/review-edit/[reviewId].tsx`.
- Tap any visit in the patient profile timeline → opens the edit screen.
- Edit date, work done, notes, photos. Add or remove photos; orphans are cleaned up on save.
- **Audit trail**: every edit appended to `patient.editHistory` with `field`, `oldValue → newValue`, timestamp. Visible in the profile's "Edit History" card.
- Delete-review action available from the same screen.

### New store actions
- `updateReview(patientId, reviewId, updates, edits)` — safe-merge update with audit trail.
- `deleteReview(patientId, reviewId)` — removes review + photo files.

### Performance
- Patient list: already virtualised by `FlatList`. Comfortable up to a few thousand patients.
- Photo gallery: thumbnails (15 KB) keep memory usage low; cached by `expo-image`. Even hundreds of photos scroll smoothly.
- PDF still generates from full-res file paths (read into base64 on demand only during export).

## Final check-list (v1.2)
- ✅ Aspect ratio preserved — list view uses `contentFit="contain"`; grid is intentionally cropped square thumbnails (tap → full uncropped view).
- ✅ Full-screen viewer with zoom + pan + swipe between images.
- ✅ Grid + list layout toggle.
- ✅ Image performance: compression + caching + lazy loading + thumbnail tier.
- ✅ Review edits with audit history, visible on profile.
- ✅ Pagination via FlatList virtualisation (no need for explicit pagination yet).
- ✅ Thumbnail system end-to-end.

## Companion artifacts
- `/app/MIT_APP_INVENTOR_GUIDE.md` — MIT App Inventor textual walkthrough.
- `/app/APK_BUILD_GUIDE.md` — Step-by-step EAS Build instructions.
