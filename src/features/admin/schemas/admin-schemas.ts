import { z } from 'zod'

const optionalPhone = z.string().trim().max(30, 'Nomor telepon maksimal 30 karakter.')
const optionalAddress = z.string().trim().max(2000, 'Alamat maksimal 2.000 karakter.')
const optionalBio = z.string().trim().max(2000, 'Bio maksimal 2.000 karakter.')

export const updateAdminTrainerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama trainer minimal 2 karakter.')
    .max(150, 'Nama trainer maksimal 150 karakter.'),
  email: z
    .string()
    .trim()
    .email('Masukkan alamat email yang valid.')
    .max(255, 'Email maksimal 255 karakter.'),
  phone: optionalPhone,
  address: optionalAddress,
  bio: optionalBio,
})

export const createAdminTrainerSchema = updateAdminTrainerSchema.extend({
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter.')
    .max(72, 'Kata sandi maksimal 72 karakter.')
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      'Kata sandi maksimal 72 byte.',
    ),
})

export const adminPackageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama paket minimal 2 karakter.')
    .max(150, 'Nama paket maksimal 150 karakter.'),
  level: z.enum(['PEMULA', 'DASAR'], { error: 'Pilih level paket kursus.' }),
  total_hours: z
    .number({ error: 'Pilih durasi paket kursus.' })
    .refine((hours) => [6, 8, 10, 12].includes(hours), {
      message: 'Durasi paket hanya boleh 6, 8, 10, atau 12 jam.',
    }),
  price: z
    .number({ error: 'Masukkan harga paket kursus.' })
    .int('Harga harus berupa angka bulat.')
    .positive('Harga paket harus lebih besar dari 0.'),
  description: z
    .string()
    .trim()
    .max(2000, 'Deskripsi maksimal 2.000 karakter.'),
})

export const adminMaterialSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama materi minimal 2 karakter.')
    .max(200, 'Nama materi maksimal 200 karakter.'),
  description: z
    .string()
    .trim()
    .max(2000, 'Deskripsi maksimal 2.000 karakter.'),
  sequence: z
    .number({ error: 'Masukkan nomor urut materi.' })
    .int('Nomor urut harus berupa angka bulat.')
    .positive('Nomor urut harus lebih besar dari 0.'),
})

export type CreateAdminTrainerFormValues = z.infer<typeof createAdminTrainerSchema>
export type UpdateAdminTrainerFormValues = z.infer<typeof updateAdminTrainerSchema>
export type AdminPackageFormValues = z.infer<typeof adminPackageSchema>
export type AdminMaterialFormValues = z.infer<typeof adminMaterialSchema>
