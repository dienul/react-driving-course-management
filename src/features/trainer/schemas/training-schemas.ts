import { z } from 'zod'

export const trainerAssessmentSchema = z.object({
  assessments: z
    .array(
      z.object({
        sub_material_id: z.number().int().positive(),
        skill_status: z.enum(['NOT_STARTED', 'PRACTICED', 'MASTERED']),
      }),
    )
    .min(1, 'Pilih minimal satu kemampuan yang dilatih.')
    .max(100, 'Maksimal 100 kemampuan dapat disimpan sekaligus.'),
})

export const trainerEvaluationSchema = z.object({
  predicate: z.enum(['KURANG', 'CUKUP', 'BAIK', 'SANGAT_BAIK'], {
    error: 'Pilih predikat hasil latihan.',
  }),
  notes: z
    .string()
    .trim()
    .min(1, 'Catatan latihan wajib diisi.')
    .max(5000, 'Catatan latihan maksimal 5.000 karakter.'),
  recommendation: z
    .string()
    .trim()
    .min(1, 'Rekomendasi latihan berikutnya wajib diisi.')
    .max(5000, 'Rekomendasi maksimal 5.000 karakter.'),
})

export type TrainerAssessmentFormValues = z.infer<typeof trainerAssessmentSchema>
export type TrainerEvaluationFormValues = z.infer<typeof trainerEvaluationSchema>
