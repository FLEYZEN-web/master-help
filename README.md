# Master-Help Minsk — Website Redesign

Modern Next.js 15 + Tailwind CSS v4 redesign of `https://minsk.master-help.by/` («Муж на час в Минске — Мастер Хелп») with SEO URL preservation, Telegram lead notifications, and a built-in Admin Panel.

## Features

- **Modern Responsive UI**: Light-first architectural design (`DESIGN.md`), compact 5-item default price catalog expandable to all 60 services with live search, ERIP/E-POS payment guide, Minsk 9-district coverage, and official legal requisites (`ООО «Услуга Плюс»`).
- **Full SEO Structure Preservation** (`trailingSlash: true`, `sitemap.xml`, `robots.txt`, JSON-LD `HomeAndConstructionBusiness`):
  - `/`
  - `/santekhnik/`
  - `/elektrik/`
  - `/master-na-chas/`
  - `/podklyuchenie-stiralnyh-mashin/`
  - `/prochistka-kanalizacii/`
  - `/podklyuchenie-posudomoechnoj-mashiny/`
  - `/ustanovka-unitazov/`
  - `/podklyuchenie-bojlera/`
  - `/kontakty/`
  - `/privacy/`
- **Admin Panel (`/admin`)**:
  - Secured via mandatory environment variables (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`) with HMAC-SHA256 signed HttpOnly cookies.
  - Live editing of service titles, descriptions, categories, and BYN prices (synced across cards, dropdown, and SEO pages).
  - Lead management with Telegram delivery status monitoring and 1-click retry for failed notifications.
- **Telegram Lead Integration (`/api/leads`)**:
  - Sliding-window IP rate limiting, honeypot spam protection, automatic retry on transient Telegram failures, and atomic JSON persistence with `.bak` backups.

## Quick Start

```bash
cp .env.example .env.local
```

Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and a strong `ADMIN_SESSION_SECRET` (generate with `openssl rand -hex 32`) inside `.env.local`, then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the admin panel.

## Production Deployment Note

The current storage layer (`src/lib/storage.ts`) uses serialized atomic file writes and `.bak` backups suitable for a **single VPS / Node server** with persistent disk storage (and scheduled off-server backups of `/data`). If deploying to a serverless platform (e.g., Vercel) or multi-instance cluster, migrate `src/lib/storage.ts` to a managed database (PostgreSQL / Supabase / SQLite on persistent volume).
