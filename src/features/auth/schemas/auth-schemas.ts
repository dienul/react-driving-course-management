import { z } from 'zod'

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email wajib diisi.')
  .email('Masukkan alamat email yang valid.')
  .max(255, 'Email maksimal 255 karakter.')

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, 'Kata sandi wajib diisi.')
    .max(72, 'Kata sandi maksimal 72 karakter.'),
})

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Nama lengkap minimal 2 karakter.')
      .max(150, 'Nama lengkap maksimal 150 karakter.'),
    email: emailSchema,
    password: z
      .string()
      .min(8, 'Kata sandi minimal 8 karakter.')
      .max(72, 'Kata sandi maksimal 72 karakter.')
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        'Kata sandi terlalu panjang. Gunakan maksimal 72 byte.',
      ),
    confirmPassword: z.string().min(1, 'Konfirmasi kata sandi wajib diisi.'),
    phone: z.string().trim().max(30, 'Nomor telepon maksimal 30 karakter.'),
    address: z.string().trim().max(2_000, 'Alamat maksimal 2.000 karakter.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Konfirmasi kata sandi belum sesuai.',
    path: ['confirmPassword'],
  })

export type LoginFormValues = z.infer<typeof loginSchema>

export type RegisterFormValues = z.infer<typeof registerSchema>
