import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  evaluationPredicateLabels,
  statusTones,
  trainingSessionStatusLabels,
} from '@/constants/status'
import { AdminOperationsStatusBadge } from '@/features/admin/components/admin-operations-status-badge'
import { PaymentStatusBadge } from '@/features/student/components/student-status-badge'
import { TrainerSessionStatusBadge } from '@/features/trainer/components/trainer-status-badge'

describe('status mapping', () => {
  it.each([
    ['SCHEDULED', 'Terjadwal', 'primary'],
    ['IN_PROGRESS', 'Sedang Berlangsung', 'warning'],
    ['COMPLETED', 'Selesai', 'success'],
    ['CANCELLED', 'Dibatalkan', 'danger'],
    ['RESCHEDULED', 'Dijadwalkan Ulang', 'muted'],
  ])('memetakan status sesi %s', (status, label, tone) => {
    expect(trainingSessionStatusLabels[status as keyof typeof trainingSessionStatusLabels]).toBe(
      label,
    )
    expect(statusTones[status]).toBe(tone)
  })

  it('menampilkan label Indonesia secara konsisten lintas role', () => {
    const { rerender } = render(<AdminOperationsStatusBadge status="PENDING" />)
    expect(screen.getByText('Menunggu Persetujuan')).toBeInTheDocument()

    rerender(<TrainerSessionStatusBadge status="IN_PROGRESS" />)
    expect(screen.getByText('Sedang Berlangsung')).toBeInTheDocument()

    rerender(<PaymentStatusBadge status="PAID" />)
    expect(screen.getByText('Lunas')).toBeInTheDocument()
  })

  it('memetakan seluruh predikat evaluasi trainer', () => {
    expect(evaluationPredicateLabels).toEqual({
      KURANG: 'Kurang',
      CUKUP: 'Cukup',
      BAIK: 'Baik',
      SANGAT_BAIK: 'Sangat Baik',
    })
  })
})

