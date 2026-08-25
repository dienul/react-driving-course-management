import { z } from 'zod'

const wholeHour = /^(?:0[89]|1[0-7]):00$/

export const trainerAvailabilitySchema = z
  .object({
    available_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Pilih tanggal ketersediaan yang valid.')
      .refine((value) => {
        const [year, month, day] = value.split('-').map(Number)
        const date = new Date(year, month - 1, day)
        return date.getDay() !== 0 && date.getDay() !== 6
      }, 'Ketersediaan hanya dapat dibuat pada hari Senin sampai Jumat.'),
    start_time: z
      .string()
      .regex(wholeHour, 'Pilih jam mulai antara 08.00 dan 16.00.')
      .refine((value) => value !== '17:00', 'Pilih jam mulai sebelum 17.00.'),
    end_time: z
      .string()
      .regex(wholeHour, 'Pilih jam selesai antara 09.00 dan 17.00.')
      .refine((value) => value !== '08:00', 'Pilih jam selesai setelah 08.00.'),
  })
  .refine((values) => values.end_time > values.start_time, {
    path: ['end_time'],
    message: 'Jam selesai harus lebih besar dari jam mulai.',
  })

export type TrainerAvailabilityFormValues = z.infer<
  typeof trainerAvailabilitySchema
>
