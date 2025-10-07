# 🎵 SpotiDL — Spotify Playlist Downloader

SpotiDL is a simple full-stack web app that lets you **download Spotify playlists** as individual MP3 files.  
It uses a **Next.js frontend (on Vercel)** and an **Express + Python backend** for actual downloading.

> 🌐 **Live site:** [https://spotidl-six.vercel.app](https://spotidl-six.vercel.app)  
> ⚙️ The backend might not always be online — it’s hosted locally using **ngrok**, so if it’s running, you can check it out!  
> 🐢 Note: The download process is a bit **slow**, especially for large playlists.

---

## 🚀 Features

- 🎧 Download full Spotify playlists  
- 📂 Receive each track as a **separate MP3 file** (no ZIPs)  
- 📡 Frontend on Vercel + backend through local/ngrok tunnel  
- 💬 Clean and responsive UI (works on desktop & mobile)

---

## 🧠 Tech Stack

| Layer | Technology |
|-------|-------------|
| **Frontend** | Next.js (React, TypeScript) |
| **Backend** | Express.js |
| **Downloader** | Python + yt-dlp |
| **Hosting** | Vercel (Frontend), Ngrok / Localhost (Backend) |

---

## 🧩 How It Works

1. You paste a Spotify playlist link into the web app.  
2. The frontend sends the playlist ID to the backend (`/download/:playlistId`).  
3. The backend uses Python (`yt-dlp`) to fetch and convert each track.  
4. Once ready, the `/playlist` endpoint lists all downloadable MP3 links.

---

## ⚠️ Notes

- The backend must be running for the app to function.  
- The first download can take a while depending on playlist size and system speed.  
- If you see **“fetch failed”**, the backend is likely offline.

---

## 🧑‍💻 Developer Info

If you want to run it locally:

### Backend
```bash
git clone <repo-url>
cd backend
npm install
node server.js
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Then connect them using your ngrok URL in `.env.local`:
```
NEXT_PUBLIC_API_URL=https://<your-ngrok-url>.ngrok-free.dev
```

---

### 💬 Credits
Created by [Your Name or GitHub Username]  
Inspired by the need to make Spotify playlist downloading simple and accessible.
