# SIGAP Virosense — Frontend

Aplikasi web skrining awal infeksi menular seksual (HIV, herpes genital, HPV/kutil kelamin).
Hasil skrining bersifat **informasi awal, bukan diagnosis medis**.

> **Catatan repo production**
> Repo ini adalah salinan production dari repo pengembangan privat.
> Jangan mengedit file di sini secara langsung — perubahan akan tertimpa saat
> publikasi berikutnya. Perbaikan dilakukan di repo pengembangan, lalu
> dijalankan skrip publish.

## Stack

- Vite + React + TypeScript
- Tailwind CSS
- React Router
- Supabase (`@supabase/supabase-js`) sebagai backend eksternal

## Menjalankan lokal

```bash
npm ci
cp .env.example .env
npm run dev
```

Isi `.env` dengan kredensial project Supabase Anda:

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Jangan pernah memakai `service_role`, connection string Postgres, atau password
database di frontend. Kedua variabel di atas adalah satu-satunya env yang
dibutuhkan aplikasi ini.

## Build

```bash
npm run lint
npm run build
npm run preview
```

Hasil build ada di `dist/`.

## Deployment

Production dideploy otomatis oleh Vercel dari repo ini:

- Framework: Vite
- Root Directory: `.`
- Install Command: `npm ci`
- Build Command: `npm run build`
- Output Directory: `dist`

`vercel.json` sudah berisi rewrite SPA agar URL seperti `/admin/dashboard`
tidak 404 saat dibuka langsung atau di-refresh.

Environment variables diatur di dashboard Vercel, bukan di repo.

## Privasi dan keamanan

- Halaman pengguna tidak menyimpan pilihan gejala ke storage perangkat.
- Perhitungan skrining berjalan di browser.
- Data publik dilindungi Row Level Security (RLS) di Supabase.
- Repo ini tidak memuat kunci rahasia apa pun.

## Lisensi dan atribusi

Proyek akademik Prodi Teknologi Laboratorium Medik, Universitas Jenderal
Achmad Yani, Cimahi. Data medis dan rekomendasi laboratorium perlu ditinjau
tenaga medis sebelum dianggap final.
