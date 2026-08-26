import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { TrainerAssessmentForm } from '@/features/trainer/components/trainer-assessment-form'
import type { TrainerCurriculumSkill } from '@/features/trainer/types/training-process'

const assessmentMocks = vi.hoisted(() => ({
  mutate: vi.fn(),
}))

vi.mock('@/features/trainer/hooks/use-trainer-training', () => ({
  useSaveTrainerAssessments: () => ({
    isPending: false,
    mutate: assessmentMocks.mutate,
  }),
}))

const curriculum: TrainerCurriculumSkill[] = [
  {
    material_id: 1,
    material_name: 'Kontrol Dasar',
    sub_material_id: 11,
    sub_material_name: 'Kemudi',
  },
  {
    material_id: 1,
    material_name: 'Kontrol Dasar',
    sub_material_id: 12,
    sub_material_name: 'Kopling',
  },
]

beforeEach(() => {
  assessmentMocks.mutate.mockReset()
})

describe('TrainerAssessmentForm', () => {
  it('memvalidasi minimal satu kemampuan sebelum menyimpan', async () => {
    const user = userEvent.setup()
    render(
      <TrainerAssessmentForm
        sessionId={71}
        curriculum={curriculum}
        assessments={[]}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Simpan penilaian' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Pilih minimal satu kemampuan yang dilatih.',
    )
    expect(assessmentMocks.mutate).not.toHaveBeenCalled()
  })

  it('mengirim ID sub-material backend dan status segmented yang dipilih', async () => {
    const user = userEvent.setup()
    render(
      <TrainerAssessmentForm
        sessionId={71}
        curriculum={curriculum}
        assessments={[]}
      />,
    )

    const steering = screen.getByRole('group', { name: 'Penilaian Kemudi' })
    await user.click(within(steering).getByRole('button', { name: 'Dikuasai' }))
    expect(within(steering).getByRole('button', { name: 'Dikuasai' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('button', { name: 'Simpan penilaian' }))
    expect(assessmentMocks.mutate).toHaveBeenCalledOnce()
    expect(assessmentMocks.mutate.mock.calls[0]?.[0]).toEqual({
      assessments: [{ sub_material_id: 11, skill_status: 'MASTERED' }],
    })
  })

  it('menjadi read-only setelah sesi selesai', () => {
    render(
      <TrainerAssessmentForm
        sessionId={71}
        curriculum={curriculum}
        assessments={[
          {
            id: 91,
            training_session_id: 71,
            material_id: 1,
            material_name: 'Kontrol Dasar',
            sub_material_id: 11,
            sub_material_name: 'Kemudi',
            skill_status: 'PRACTICED',
            created_at: '2026-08-26T00:00:00Z',
            updated_at: '2026-08-26T00:00:00Z',
          },
        ]}
        readOnly
      />,
    )

    expect(
      screen.getByText('Penilaian sesi yang sudah selesai tidak dapat diubah.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Simpan penilaian' })).not.toBeInTheDocument()
    expect(screen.getByText('Sudah Dilatih')).toBeInTheDocument()
  })
})

