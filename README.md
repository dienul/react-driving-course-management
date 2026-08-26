# DriveAcademy Web Client

Frontend production untuk sistem manajemen kursus mengemudi DriveAcademy.
Aplikasi ini menyediakan satu login bersama dan portal berbasis role untuk
siswa, trainer, dan administrator. Backend berada pada repository Golang
terpisah dan diakses melalui REST API.

Production:

- Frontend: https://drive-academy.up.railway.app
- Backend: https://go-driving-course-management-production.up.railway.app
- Swagger backend: https://go-driving-course-management-production.up.railway.app/swagger/index.html

## Technology stack

- React 19, TypeScript, dan Vite.
- Tailwind CSS serta komponen bergaya shadcn/ui berbasis Radix primitives.
- React Router untuk public, protected, dan role-based routes.
- TanStack Query untuk server state dan cache.
- Axios untuk HTTP client dan JWT interceptors.
- React Hook Form dan Zod untuk form serta validasi.
- TanStack Table untuk tabel admin.
- React DayPicker untuk kalender jadwal.
- Motion untuk animasi dengan dukungan reduced motion.
- Sonner untuk notifikasi.
- Vitest, React Testing Library, user-event, jest-dom, dan jsdom untuk test.
- Caddy untuk menyajikan production build dan SPA fallback.

## Architecture

Aplikasi menggunakan arsitektur feature-based. UI tidak menghitung ulang aturan
bisnis yang dimiliki backend; response API tetap menjadi sumber data utama.

```text
src/
|-- app/                 # Router, providers, TanStack Query
|-- components/
|   |-- layout/          # Public, student, trainer, admin layouts
|   |-- shared/          # Dialog, loading, error, transition
|   `-- ui/              # Button, card, input, badge, calendar
|-- constants/           # Route, navigation, status mapping
|-- features/
|   |-- auth/            # Login dan registrasi
|   |-- student/         # Course, jadwal, progress, payment
|   |-- trainer/         # Availability, training mode, review
|   `-- admin/           # Master data, operations, finance
|-- hooks/               # Shared hooks
|-- lib/                 # Axios, storage, formatting, query keys
|-- providers/           # AuthContext
|-- routes/              # Guest, protected, dan role guards
`-- test/                # Global Vitest setup
```

Setiap feature umumnya memisahkan `api`, `hooks`, `pages`, `components`,
`schemas`, dan `types`. Komponen invoice, certificate, badge, dialog, serta
resource state digunakan ulang antarhalaman bila sesuai.

## Environment variables

Salin contoh environment:

```bash
cp .env.example .env
```

Konfigurasi lokal:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Konfigurasi Railway production:

```env
VITE_API_BASE_URL=https://go-driving-course-management-production.up.railway.app
```

`VITE_API_BASE_URL` adalah public build-time variable. Jangan menaruh token,
password, database URL, atau secret pada variable berawalan `VITE_`. Perubahan
nilai variable memerlukan build dan deployment baru.

Nilai sebaiknya tidak diakhiri garis miring karena API path sudah diawali `/api`.

## Local setup

Persyaratan:

- Node.js 22 atau versi LTS yang kompatibel.
- npm.
- Backend Golang aktif pada URL yang dikonfigurasi.

Instal dan jalankan:

```bash
npm ci
npm run dev
```

Buka http://localhost:5173.

Perintah yang tersedia:

| Command | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan Vite development server |
| `npm test` | Menjalankan seluruh test satu kali |
| `npm run test:watch` | Menjalankan Vitest dalam watch mode |
| `npm run typecheck` | Memeriksa TypeScript |
| `npm run lint` | Menjalankan ESLint |
| `npm run build` | Membuat production bundle di `dist/` |
| `npm run preview` | Meninjau production bundle secara lokal |

## Backend API configuration

Dalam mode development, request `/api/*` diproxy oleh Vite menuju
`VITE_API_BASE_URL`. Pada production, Axios memanggil backend URL secara
langsung.

Backend production harus mengizinkan origin frontend:

```env
CORS_ALLOWED_ORIGINS=https://drive-academy.up.railway.app,http://localhost:5173
```

CORS harus menerima `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, dan
`OPTIONS`, serta header `Origin`, `Content-Type`, `Accept`, dan
`Authorization`. Preflight `OPTIONS` harus diproses sebelum JWT/role
middleware.

## Authentication handling

- `/login` digunakan oleh semua role.
- `/register` hanya membuat akun student.
- JWT disimpan pada localStorage dengan key
  `driving_course_access_token`.
- AuthContext melakukan bootstrap user melalui `GET /api/v1/auth/me`.
- Axios menambahkan `Authorization: Bearer <token>`.
- Response 401 membersihkan token/cache dan mengarahkan user ke login.
- Response 403 mengarahkan user ke halaman akses ditolak.
- ProtectedRoute dan RoleRoute mencegah akses lintas role.
- Intended route disimpan ketika user diarahkan ke login.

Jangan mencatat JWT ke log atau memasukkannya ke source control.

## Role portals

### Student

Student dapat:

- Mendaftar dan login.
- Memilih paket, checkout, dan melakukan simulasi pembayaran.
- Melihat invoice resmi.
- Melihat course aktif serta progress kemampuan.
- Memilih slot trainer, booking, cancel, dan reschedule sesi.
- Melihat riwayat assessment.
- Memberikan atau memperbarui review trainer.
- Melihat certificate setelah course selesai.
- Memperbarui profil.

Route utama: `/student/dashboard`, `/student/course`,
`/student/schedule`, `/student/progress`, dan `/student/profile`.

### Trainer

Trainer dapat:

- Mengelola availability.
- Melihat agenda dan detail siswa.
- Memulai training session.
- Mengisi segmented skill assessment.
- Mengisi evaluation dan recommendation.
- Menyelesaikan session setelah prasyarat terpenuhi.
- Melihat history serta review siswa.
- Memperbarui profil.

Route utama: `/trainer/dashboard`, `/trainer/schedule`,
`/trainer/availability`, `/trainer/training-sessions`,
`/trainer/reviews`, dan `/trainer/profile`.

### Admin

Admin dapat:

- Mengelola student, trainer, package, material, dan sub-material.
- Publish/cancel trainer availability.
- Melihat, cancel, dan reschedule training session.
- Memantau enrollment.
- Memantau payment dan invoice secara read-only.
- Memantau review trainer secara read-only.
- Memantau certificate secara read-only.

Route utama dikelompokkan ke People, Operations, Finance, dan More. Pada mobile
data tabel berubah menjadi card agar tidak memerlukan horizontal scrolling.

## Responsive and accessibility strategy

- Mobile-first dengan breakpoint tablet dan desktop.
- Header serta bottom navigation pada mobile/tablet.
- Collapsible sidebar dan topbar pada desktop.
- ResponsiveDialog tampil sebagai bottom sheet pada mobile dan dialog di desktop.
- CTA kritis seperti booking dan payment tetap mudah dijangkau di mobile.
- Safe-area digunakan untuk perangkat dengan notch/home indicator.
- Loading memakai skeleton; empty dan error state memakai copy Indonesia.
- Semua form memiliki label, error association, dan pending/disabled state.
- Skip link, visible focus, focus trap, semantic landmark, dan screen-reader
  announcements tersedia.
- Animasi mengikuti `prefers-reduced-motion`.
- Status memakai mapping label/tone terpusat.

## State management

- Auth session: AuthContext.
- Server state: TanStack Query.
- Form state: React Hook Form.
- Validation: Zod.
- Local UI state: React state.

Query key dikelompokkan per role. Mutation memperbarui atau invalidasi cache yang
relevan. Query 4xx tidak di-retry otomatis; network/server error mendapat retry
terbatas. Mutation tidak di-retry otomatis untuk mencegah duplikasi transaksi.

## Testing

Repository menyimpan 41 test pada 8 file. Fokus pengujian:

- Auth redirect, guest route, dan role protection.
- Login/register validation.
- API error localization.
- Axios 401/403 handling.
- Booking conflict UI.
- Payment validation dan double-submit prevention.
- Status mapping.
- Trainer assessment interaction dan read-only mode.

Jalankan quality gate lengkap:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Browser smoke test digunakan untuk alur student, trainer, admin, serta layout
mobile/tablet/desktop.

## Production deployment on Railway

Repository menyertakan:

- `Dockerfile`: build deterministik memakai `npm ci`.
- `Caddyfile`: gzip/zstd, health endpoint, dan SPA fallback ke `index.html`.
- `railway.json`: health check `/health` dan restart policy.
- `.dockerignore`: mengecualikan dependency, build output, dan local env.

Langkah deployment:

1. Hubungkan repository frontend ke Railway.
2. Pastikan root directory menunjuk ke repository ini.
3. Tambahkan variable:
   `VITE_API_BASE_URL=https://go-driving-course-management-production.up.railway.app`.
4. Deploy ulang agar variable Vite tertanam saat build.
5. Generate public domain dan biarkan Railway meneruskan trafik ke `$PORT`.
6. Pada backend, set
   `CORS_ALLOWED_ORIGINS=https://drive-academy.up.railway.app,http://localhost:5173`.
7. Redeploy backend setelah variable CORS berubah.

Caddy melayani `/health` dengan status 200 dan menangani direct refresh pada
route React seperti `/student/dashboard` atau `/admin/payments`.

## Production verification checklist

Setelah deployment terbaru:

- [ ] `/health` mengembalikan 200.
- [ ] Halaman login tampil pada mobile dan desktop.
- [ ] Registrasi student berhasil dan kembali ke login.
- [ ] Login student membuka student dashboard.
- [ ] Student dapat package -> checkout -> payment -> invoice.
- [ ] Booking, cancel, dan reschedule student berfungsi.
- [ ] Login trainer membuka trainer dashboard dan training mode.
- [ ] Assessment, evaluation, dan complete session berfungsi.
- [ ] Login admin membuka admin dashboard.
- [ ] Master data, operations, finance, review, dan certificate dapat dibuka.
- [ ] Refresh direct route tidak menghasilkan 404.
- [ ] Browser tidak menampilkan CORS/preflight error.
- [ ] Layout tidak overflow pada 390 px, tablet, dan desktop.

Akun trainer/admin dibuat melalui backend/database. Jangan menyimpan credential
production di README.

## Known limitation / follow-up

Hasil evaluation dan assessment trainer saat ini belum tersedia read-only pada
detail session untuk student dan admin. Follow-up memerlukan endpoint backend
berizin role/ownership yang sesuai, kemudian integrasi pada kedua halaman detail.
Trainer tetap menjadi satu-satunya role yang dapat mengubah assessment/evaluation.

## Security and production notes

- Hanya public backend URL yang boleh memakai prefix `VITE_`.
- HTTPS wajib digunakan di production.
- Backend tetap berwenang atas role, ownership, amount, score, dan status.
- Jangan memakai wildcard CORS untuk production.
- Jangan menyimpan token, password, atau production database URL di repository.
- Setelah mengubah variable build-time, gunakan deployment yang melakukan rebuild.
