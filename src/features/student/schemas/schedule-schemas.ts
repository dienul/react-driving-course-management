import { z } from 'zod'

export const sessionBookingSchema = z.object({
  trainer_availability_id: z
    .number()
    .int()
    .positive('Pilih jadwal trainer terlebih dahulu.'),
  start_time: z
    .string()
    .regex(/^(0[8-9]|1[0-5]):00$/, 'Pilih jam latihan yang tersedia.'),
})

export const sessionCancellationSchema = z.object({
  cancellation_reason: z
    .string()
    .trim()
    .min(2, 'Alasan pembatalan minimal 2 karakter.')
    .max(2000, 'Alasan pembatalan maksimal 2.000 karakter.'),
})

export type SessionBookingFormValues = z.infer<typeof sessionBookingSchema>
export type SessionCancellationFormValues = z.infer<
  typeof sessionCancellationSchema
>
