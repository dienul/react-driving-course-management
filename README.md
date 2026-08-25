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

## Portal responsif

Ketiga role menggunakan satu aplikasi React dengan layout yang menyesuaikan
ukuran layar:

- Mobile dan tablet: header mobile serta bottom navigation berisi lima menu.
- Desktop: sidebar yang dapat diperkecil, topbar, dan area konten yang lebih luas.

### Student

- `/student/dashboard`
- `/student/schedule`
- `/student/course`
- `/student/progress`
- `/student/profile`
- `/student/packages`, `/student/invoices`, dan `/student/certificates`.

### Trainer

- `/trainer/dashboard`
- `/trainer/schedule`
- `/trainer/availability`
- `/trainer/reviews`
- `/trainer/profile`

### Admin

Navigasi mobile dikelompokkan menjadi Dashboard, People, Operations, Finance,
dan More. Sidebar desktop menampilkan resource administrasi secara langsung.

- People: `/admin/students`, `/admin/trainers`.
- Operations: `/admin/packages`, `/admin/curriculum`,
  `/admin/availability`, `/admin/training-sessions`, `/admin/enrollments`.
- Finance: `/admin/payments`, `/admin/invoices`.
- More: `/admin/reviews`, `/admin/certificates`, `/admin/profile`.

Pada Phase 3, halaman resource masih merupakan placeholder. API dan fitur
bisnis akan ditambahkan bertahap pada phase berikutnya.

## Development proxy

Saat development, request `/api/*` diteruskan melalui proxy Vite menuju
`VITE_API_BASE_URL`. Ini menghindari masalah CORS ketika frontend dan backend
berjalan pada origin berbeda. Deployment production yang memanggil backend
secara langsung tetap memerlukan konfigurasi CORS pada backend atau reverse proxy.
