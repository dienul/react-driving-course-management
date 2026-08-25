import { z } from 'zod'

export const trainerReviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, 'Pilih rating antara 1 sampai 5 bintang.')
    .max(5, 'Pilih rating antara 1 sampai 5 bintang.'),
  feedback: z
    .string()
    .trim()
    .max(2000, 'Ulasan maksimal 2.000 karakter.'),
})

export type TrainerReviewFormValues = z.infer<typeof trainerReviewSchema>
