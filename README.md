# Llora (inspired by [Sonora](https://github.com/sonorahq/sonora) and [Nora](https://github.com/Sandakan/Nora))

A lightweight, local-first desktop music player built with **Tauri v2**, **React**, **TypeScript**, and a **Rust** audio & metadata engine.

> Built as a hands-on learning project focused on clean architecture, Rust audio/database fundamentals, and customizable visual themes.

---

## Features

- **Native Rust Audio Engine (`rodio`)** --> Pure-Rust playback supporting `mp3`, `flac`, `wav`, `ogg`, and `m4a` with play/pause, stop, queue & shuffle controls, seekable progress bar, adjustable playback speed, selectable volume curves, and optional last-track restoration on launch.
- **Local Library Indexing (`walkdir` + `lofty` + `rusqlite`)** --> Recursively scans your music folder, extracts tags (`title`, `artist`, `album`, `album_artist`, `track_number`, `release_year`, `duration`), resizes and deduplicates album artwork on disk, and stores metadata in a local SQLite database with a proper many-to-many `track_artists` join table.
- **Play Count Tracking** --> Automatically increments play counts once a track passes a configurable listen threshold (with optional custom slider), guarded against seeking straight past the threshold.
- **Rich Library & Detail Views** --> Browse **Library** (sortable columns, summary stats, optional A–Z letter grid), **Albums**, **Artists** (with comma-separated artist splitting), **Search**, and dedicated **Song**, **Album**, and **Artist** detail pages, plus a right-click context menu.
- **Built-in Tag & Lyrics Editor** --> Edit metadata directly in the audio file (dedicated ID3v2 handling for MP3, `lofty` for other formats) and manage embedded **unsynced**, **LRC synced**, or **TTML** lyrics via file upload or inline text editing, automatically reloading the track in the database.
- **Lyrics Viewer** --> Supports **TTML**, **SYLT**, **LRC**, and plain unsynced lyrics with configurable source priority (default **`TTML > SYLT > USLT`**), smooth `requestAnimationFrame` auto-scroll, text scale, optional custom active/nearby/distant colors.
- **Shareable Lyric Cards** - a Spotify-style PNG card export (via HTML5 `<canvas>`) or clipboard copy.
- **Linux MPRIS Integration (`mpris-server`)** --> Control playback and view metadata from `playerctl` and desktop media widgets on Linux.
- **Keyboard Controls** --> Control playback with `Space` (play/pause) and `ArrowLeft` / `ArrowRight` (previous/next track), plus media keys.
- **8 Built-in Themes & Persisted Settings** --> Powered by Zustand `persist` and CSS design tokens with `Manrope` + `IBM Plex Mono` typography:
  - **Midnight**, **Neo-Brutalist**, **Retro XP**, **Glassmorphism**, **Neumorphism**, **Flat Design**, **Cyberpunk HUD**, and **Liquid Glass**, plus an optional bottom player bar blur toggle.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Desktop Shell** | [Tauri v2](https://v2.tauri.app/) (dialog, fs, opener plugins) |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Zustand, React Router, Lucide Icons |
| **Backend (Rust)** | `rodio` (audio playback), `lofty` (tag, artwork, `USLT`/`SYLT`/`TXXX` parsing & writing), `rusqlite` (SQLite), `walkdir`, `serde`, `image`, `mpris-server` (Linux) |

---

## Getting Started

### Prerequisites

- **Node.js** & **pnpm**
- **Rust** toolchain (`rustup`, `cargo`)
- **Tauri v2 system dependencies** (e.g., WebKitGTK / build essentials on Linux --> see the [Tauri Prerequisites Guide](https://v2.tauri.app/start/prerequisites/))

### Run in Development

```bash
# Install frontend dependencies
pnpm install

# Start Vite + Tauri desktop app
pnpm tauri dev
```

### Build for Production

```bash
pnpm tauri build
```