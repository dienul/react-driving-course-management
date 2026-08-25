import { z } from 'zod'

export const adminCancellationSchema = z.object({
  cancellation_reason: z
    .string()
    .trim()
    .min(2, 'Alasan pembatalan minimal 2 karakter.')
    .max(2000, 'Alasan pembatalan maksimal 2.000 karakter.'),
})

export const adminRescheduleSchema = z.object({
  trainer_availability_id: z
    .number({ error: 'Pilih jadwal trainer yang tersedia.' })
    .int('Pilih jadwal trainer yang valid.')
    .positive('Pilih jadwal trainer yang tersedia.'),
  start_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):00$/, 'Pilih jam mulai latihan yang tersedia.'),
})

export type AdminCancellationFormValues = z.infer<typeof adminCancellationSchema>
export type AdminRescheduleFormValues = z.infer<typeof adminRescheduleSchema>
