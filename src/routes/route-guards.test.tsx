import { render, screen } from '@testing-library/react'
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { AuthContext, type AuthContextValue } from '@/providers/auth-context'
import { GuestRoute } from '@/routes/guest-route'
import { ProtectedRoute } from '@/routes/protected-route'
import { RoleRoute } from '@/routes/role-route'

const user = {
  id: 1,
  name: 'Dienul Haq',
  email: 'dienul@example.com',
  role: 'STUDENT' as const,
  status: 'ACTIVE' as const,
  created_at: '2026-08-26T00:00:00Z',
  updated_at: '2026-08-26T00:00:00Z',
}

function auth(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
    ...overrides,
  }
}

function LocationState() {
  const location = useLocation()
  return (
    <div>
      <span data-testid="path">{location.pathname}</span>
      <span data-testid="from">
        {(location.state as { from?: string } | null)?.from ?? ''}
      </span>
    </div>
  )
}

function renderRoutes(context: AuthContextValue, initialEntry: string) {
  return render(
    <AuthContext value={context}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/login" element={<LocationState />} />
          <Route path="/403" element={<LocationState />} />
          <Route path="/student/dashboard" element={<LocationState />} />
          <Route element={<GuestRoute />}>
            <Route path="/guest" element={<p>Halaman tamu</p>} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<RoleRoute allowedRoles={['STUDENT']} />}>
              <Route path="/student/private" element={<p>Konten siswa</p>} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/private" element={<Outlet />}>
              <Route index element={<p>Konten privat</p>} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext>,
  )
}

describe('route protection', () => {
  it('menampilkan application loading saat bootstrap autentikasi', () => {
    renderRoutes(auth({ isLoading: true }), '/private')
    expect(screen.getByRole('main')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('Menyiapkan akun Anda...')).toBeInTheDocument()
  })

  it('mengarahkan pengunjung ke login dan mempertahankan tujuan lengkap', () => {
    renderRoutes(auth(), '/private?tab=jadwal')
    expect(screen.getByTestId('path')).toHaveTextContent('/login')
    expect(screen.getByTestId('from')).toHaveTextContent('/private?tab=jadwal')
  })

  it('mengizinkan pengguna terautentikasi membuka route privat', () => {
    renderRoutes(auth({ user, isAuthenticated: true }), '/private')
    expect(screen.getByText('Konten privat')).toBeInTheDocument()
  })

  it('mengarahkan role yang salah ke halaman 403', () => {
    const trainer = { ...user, role: 'TRAINER' as const }
    renderRoutes(auth({ user: trainer, isAuthenticated: true }), '/student/private')
    expect(screen.getByTestId('path')).toHaveTextContent('/403')
    expect(screen.getByTestId('from')).toHaveTextContent('/student/private')
  })

  it('mengizinkan role yang sesuai membuka portalnya', () => {
    renderRoutes(auth({ user, isAuthenticated: true }), '/student/private')
    expect(screen.getByText('Konten siswa')).toBeInTheDocument()
  })

  it('mengalihkan pengguna yang sudah login dari guest route ke dashboard role', () => {
    renderRoutes(auth({ user, isAuthenticated: true }), '/guest')
    expect(screen.getByTestId('path')).toHaveTextContent('/student/dashboard')
  })

  it('tetap menampilkan guest route untuk pengunjung', () => {
    renderRoutes(auth(), '/guest')
    expect(screen.getByText('Halaman tamu')).toBeInTheDocument()
  })
})

