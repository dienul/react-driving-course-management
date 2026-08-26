import { describe, expect, it } from 'vitest'

import { loginSchema, registerSchema } from '@/features/auth/schemas/auth-schemas'

describe('loginSchema', () => {
  it('menerima kredensial valid dan memangkas email', () => {
    expect(
      loginSchema.parse({
        email: '  siswa@example.com  ',
        password: 'password123',
      }),
    ).toEqual({ email: 'siswa@example.com', password: 'password123' })
  })

  it.each([
    [{ email: '', password: '' }, 'Email wajib diisi.'],
    [{ email: 'bukan-email', password: 'password123' }, 'Masukkan alamat email yang valid.'],
    [{ email: 'siswa@example.com', password: '' }, 'Kata sandi wajib diisi.'],
  ])('menolak login invalid %#', (values, message) => {
    const result = loginSchema.safeParse(values)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toContain(message)
    }
  })
})

describe('registerSchema', () => {
  const valid = {
    name: 'Dienul Haq',
    email: 'dienul@example.com',
    password: 'password123',
    confirmPassword: 'password123',
    phone: '081234567890',
    address: 'Bandung',
  }

  it('menerima data siswa valid dan memangkas field profil', () => {
    expect(registerSchema.parse({ ...valid, name: '  Dienul Haq  ' }).name).toBe(
      'Dienul Haq',
    )
  })

  it('menolak konfirmasi kata sandi yang berbeda', () => {
    const result = registerSchema.safeParse({
      ...valid,
      confirmPassword: 'password456',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.confirmPassword).toContain(
        'Konfirmasi kata sandi belum sesuai.',
      )
    }
  })

  it('menolak password yang melebihi batas byte bcrypt', () => {
    const password = '🚗'.repeat(19)
    const result = registerSchema.safeParse({
      ...valid,
      password,
      confirmPassword: password,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password).toContain(
        'Kata sandi terlalu panjang. Gunakan maksimal 72 byte.',
      )
    }
  })
})

