# OrthoTracker Desktop — Windows Build Guide

This guide walks you through building and running the OrthoTracker Windows software.

## Prerequisites

1.  **Node.js LTS** (v20 or newer) from https://nodejs.org.
2.  **Git** (if you want to clone the repository).

## Build Instructions

1.  **Open a terminal** and navigate to the `desktop/` folder:
    ```bash
    cd desktop
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Run in development mode** (to test without building):
    ```bash
    npm run dev
    ```

4.  **Build the Windows installer**:
    ```bash
    npm run build
    ```
    This will generate a `.exe` installer or a portable version in the `desktop/dist` directory.

## Features

- **100% Offline**: All data and photos are stored locally on your computer.
- **Patient Management**: Add, list, and search for patients.
- **Clinical Tracking**: Record chief complaints, treatment plans, and visit-by-visit progress.
- **Photo Gallery**: Attach clinical photos to patient profiles and individual reviews.
- **Data Safety**: Export and Import JSON backups from the "Import / Export" screen.

## Data Storage Location

On Windows, your data and photos are stored in:
`%AppData%\OrthoTracker\patients.json`
`%AppData%\OrthoTracker\patient-photos\`

Enjoy your modern, offline orthodontic practice assistant. 🦷
