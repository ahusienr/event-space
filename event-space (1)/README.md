# Event Space

Platform ticketing event Indonesia — temukan dan buat acara di sekitarmu.

## Fitur

- **Browse & pencarian** — cari event berdasarkan nama, lokasi, kota, kategori
- **Keranjang belanja** — tambah tiket dari beberapa event sekaligus
- **8 metode pembayaran** — QRIS, VA BCA, VA Mandiri, SeaBank, DANA, OVO, GoPay, ShopeePay
- **E-ticket + QR code** — setiap tiket punya kode unik dan QR
- **Asisten AI** — chatbot berbasis Claude untuk tanya jawab seputar event
- **Login sosial** — Google, Apple, Facebook (siap disambungkan ke Supabase Auth)
- **Profil pengguna** — nama, email, telepon, alamat — auto-fill di checkout
- **Panel admin** — dashboard pendapatan, kelola event, lihat pesanan & pengguna
- **Offline mode (PWA)** — bisa di-install dan tetap bisa browsing saat offline
- **Backend API** — semua data dikelola via API routes di Vercel

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + React 18 + Lucide React
- **Backend**: Next.js API Routes (serverless di Vercel)
- **Database**: JSON file (dev) → Google Sheets → Supabase (roadmap)
- **AI**: Anthropic Claude API
- **Deploy**: Vercel

## Struktur Project

```
event-space/
├── app/
│   ├── layout.jsx          # Root layout + PWA meta
│   ├── page.jsx             # Semua komponen UI (SPA)
│   ├── globals.css          # Global styles
│   ├── offline/page.jsx     # Halaman offline fallback
│   └── api/
│       ├── events/route.js  # CRUD events
│       ├── orders/route.js  # Checkout + list orders
│       ├── users/route.js   # Simpan profil user
│       ├── admin/route.js   # Dashboard admin (protected)
│       └── chat/route.js    # AI chat proxy
├── lib/
│   └── db.js                # Database abstraction (local/sheets)
├── public/
│   ├── sw.js                # Service worker (offline)
│   └── manifest.json        # PWA manifest
├── data/                    # JSON database (dev mode)
├── .env.example             # Template environment variables
└── vercel.json              # Vercel config
```

## Quick Start (Development)

```bash
# 1. Clone / download project
cd event-space

# 2. Install dependencies
npm install

# 3. Salin env
cp .env.example .env.local

# 4. Jalankan
npm run dev

# Buka http://localhost:3000
```

## Deploy ke Vercel

### Cara 1: Via GitHub (Recommended)
1. Push project ini ke repository GitHub
2. Buka [vercel.com](https://vercel.com), klik **New Project**
3. Import repository GitHub kamu
4. Tambahkan Environment Variables:
   - `DB_MODE` = `local` (atau `sheets` jika sudah setup Google Sheets)
   - `ADMIN_API_KEY` = (ganti dengan string acak panjang)
   - `ANTHROPIC_API_KEY` = (API key Claude kamu)
5. Klik **Deploy**

### Cara 2: Via Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

## Setup Google Sheets (Opsional)

Untuk pakai Google Sheets sebagai database:

1. Buka [Google Cloud Console](https://console.cloud.google.com)
2. Buat project baru → aktifkan **Google Sheets API**
3. Buat **Service Account** → download JSON key
4. Buat spreadsheet baru dengan 3 tab: `events`, `orders`, `users`
5. **Share** spreadsheet ke email service account
6. Set env variables:
   ```
   DB_MODE=sheets
   GOOGLE_SERVICE_ACCOUNT_EMAIL=xxx@xxx.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
   GOOGLE_SHEET_ID=1abc...xyz
   ```

## API Endpoints

| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/api/events` | — | List semua event |
| POST | `/api/events` | Admin | Tambah event baru |
| PUT | `/api/events` | Admin | Update event |
| DELETE | `/api/events` | Admin | Hapus event |
| POST | `/api/orders` | — | Buat pesanan (checkout) |
| GET | `/api/orders` | Admin | List semua pesanan |
| POST | `/api/users` | — | Simpan/update profil |
| GET | `/api/admin` | Admin | Dashboard stats |
| POST | `/api/chat` | — | AI chat |

Admin auth: kirim header `x-admin-key: <ADMIN_API_KEY>`

## Roadmap

- [ ] Supabase Auth (Google/Apple/Facebook OAuth beneran)
- [ ] Supabase PostgreSQL (ganti JSON/Sheets)
- [ ] Midtrans/Xendit payment gateway
- [ ] Email notifikasi (tiket + konfirmasi)
- [ ] Scanner tiket (validasi QR di pintu masuk)
- [ ] Seat map untuk venue dengan tempat duduk
- [ ] Dashboard analytics organizer
