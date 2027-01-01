# Devfolio

Portofolio Reyhan Septri Asta — versi React (Vite), hasil migrasi dari project Flutter Web.

## Menjalankan secara lokal

Butuh Node 20 atau lebih baru.

```sh
npm install
npm run dev       # server pengembangan
npm run build     # hasil produksi di dist/
npm run preview   # menjalankan hasil build
```

## Struktur

| Lokasi | Isi |
| --- | --- |
| `src/router.jsx` | Rute: `/`, `/formalities`, `/project`, `/project/:slug`, `/blog`, `/blog/:id`, `/phone-preview` |
| `src/components/` | Navbar + app bar mobile (`SiteShell`), kursor, `Reveal`, footer kontak |
| `src/pages/home/` | Hero, about + phone/chat, shelf project, after hours |
| `src/pages/formalities/` | Halaman About: cerita, keahlian, pengalaman |
| `src/pages/projects/` | Arsip project dan halaman detail |
| `src/pages/blog/` | Daftar tulisan dan halaman artikel |
| `src/data/` | Konten: `projects.js`, `blog.json`, `experience.json` |
| `src/assets/` | Font dan gambar |
| `public/` | PDF CV/resume, favicon, manifest |
| `chat-server/` | Relay WebSocket untuk chat di phone (lihat `docs/chat-fly.md`) |

Routing memakai hash (`/#/project`), sama seperti build Flutter, jadi tautan lama tetap berfungsi dan GitHub Pages tidak perlu fallback SPA.

## Chat langsung

Salin `.env.example` menjadi `.env` lalu isi `VITE_CHAT_WS_URL` dengan alamat `wss://…` server chat. Tanpa nilai ini chat berjalan dalam mode preview.

## Deploy

- **GitHub Pages**: workflow `.github/workflows/deploy-pages.yml` membangun dari branch `main` dan menerbitkan `dist/`. Variabel repository `CHAT_WS_URL` diteruskan sebagai `VITE_CHAT_WS_URL`.
- **Netlify**: `netlify.toml` sudah berisi perintah build dan folder publish.
