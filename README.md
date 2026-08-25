# Driving Course Management - Web Client

Web client untuk sistem manajemen kursus mengemudi yang menggunakan React,
TypeScript, Vite, Tailwind CSS, dan arsitektur berbasis fitur.

## Persiapan

1. Salin `.env.example` menjadi `.env`.
2. Atur `VITE_API_BASE_URL` agar mengarah ke backend Golang.
3. Jalankan `npm install`.
4. Jalankan `npm run dev`.

Backend lokal menggunakan `http://localhost:8080`. Untuk backend Railway,
gunakan URL deployment backend sebagai nilai `VITE_API_BASE_URL`.

## Perintah

- `npm run dev`: menjalankan development server.
- `npm run typecheck`: memeriksa tipe TypeScript.
- `npm run lint`: memeriksa aturan ESLint.
- `npm run build`: menghasilkan build production.
- `npm run preview`: melihat build production secara lokal.

## Autentikasi

- `/login`: masuk untuk akun STUDENT, TRAINER, atau ADMIN.
- `/register`: pendaftaran akun STUDENT.
- `/403`: akses tidak diizinkan.
- `/404`: halaman tidak ditemukan.

Login menyimpan JWT pada localStorage dengan key
`driving_course_access_token`, lalu memvalidasi identitas dan role pengguna
melalui `GET /api/v1/auth/me`.

Dashboard sementara tersedia untuk memverifikasi redirect role:

- `/student/dashboard`
- `/trainer/dashboard`
- `/admin/dashboard`

Saat development, request `/api/*` diteruskan melalui proxy Vite menuju
`VITE_API_BASE_URL`. Ini menghindari masalah CORS ketika frontend dan backend
berjalan pada origin berbeda. Deployment production yang memanggil backend
secara langsung tetap memerlukan konfigurasi CORS pada backend atau reverse proxy.
