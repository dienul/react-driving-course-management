import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { SessionBookingDialog } from '@/features/student/components/session-booking-dialog'
import type { ScheduleSelection } from '@/features/student/types/schedule'

const selection: ScheduleSelection = {
  availability_id: 51,
  trainer: { id: 21, name: 'Pandu Pratama' },
  available_date: '2026-09-02',
  slot: { start_time: '08:00', end_time: '10:00' },
}

describe('SessionBookingDialog', () => {
  it('menampilkan konflik booking terlokalisasi dan tidak menutup saat pending', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onConfirm = vi.fn()

    render(
      <SessionBookingDialog
        open
        onOpenChange={onOpenChange}
        selection={selection}
        mode="booking"
        onConfirm={onConfirm}
        isPending
        error="Jadwal tersebut baru saja diambil oleh siswa lain. Silakan pilih jadwal lain."
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Jadwal tersebut baru saja diambil oleh siswa lain.',
    )
    expect(screen.getByRole('button', { name: 'Memproses...' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Periksa kembali' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Memproses...' }))
    expect(onConfirm).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('mengirim konfirmasi tepat sekali dengan detail jadwal yang dipilih', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()

    render(
      <SessionBookingDialog
        open
        onOpenChange={vi.fn()}
        selection={selection}
        mode="booking"
        onConfirm={onConfirm}
        isPending={false}
      />,
    )

    expect(screen.getByText('Pandu Pratama')).toBeInTheDocument()
    expect(screen.getByText('08.00–10.00 WIB')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Konfirmasi booking' }))
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('tidak merender dialog ketika belum ada selection', () => {
    render(
      <SessionBookingDialog
        open
        onOpenChange={vi.fn()}
        selection={null}
        mode="booking"
        onConfirm={vi.fn()}
        isPending={false}
      />,
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

