import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { PaymentPage } from '@/features/student/pages/payment-page'

const paymentMocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  status: 'UNPAID' as 'UNPAID' | 'PAID',
}))

vi.mock('@/features/student/hooks/use-student-course', async () => {
  const React = await import('react')

  return {
    useStudentPayment: () => ({
      isPending: false,
      isError: false,
      refetch: vi.fn(),
      data: {
        enrollment: {
          id: 81,
          student_id: 11,
          package_id: 31,
          package_name: 'Paket Pemula Enam Jam',
          package_price: 900000,
          total_hours: 6,
          status: 'PENDING_PAYMENT',
          started_at: null,
          completed_at: null,
          created_at: '2026-08-26T00:00:00Z',
          updated_at: '2026-08-26T00:00:00Z',
        },
        payment: {
          id: 91,
          enrollment_id: 81,
          payment_code: 'PAY-20260826-0001',
          amount: 900000,
          payment_method: null,
          status: paymentMocks.status,
          paid_at: paymentMocks.status === 'PAID' ? '2026-08-26T00:00:00Z' : null,
          created_at: '2026-08-26T00:00:00Z',
          updated_at: '2026-08-26T00:00:00Z',
        },
      },
    }),
    usePayStudentPayment: () => {
      const [isPending, setIsPending] = React.useState(false)

      return {
        isPending,
        mutate: (payload: { payment_method: 'BANK_TRANSFER' | 'CASH' }) => {
          paymentMocks.mutate(payload)
          setIsPending(true)
        },
      }
    },
  }
})

function renderPayment() {
  return render(
    <MemoryRouter initialEntries={['/student/payments/91']}>
      <Routes>
        <Route path="/student/payments/:id" element={<PaymentPage />} />
        <Route path="/student/payments/:id/success" element={<p>Pembayaran berhasil</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  paymentMocks.mutate.mockReset()
  paymentMocks.status = 'UNPAID'
})

describe('PaymentPage', () => {
  it('memvalidasi metode pembayaran sebelum mutation', async () => {
    const user = userEvent.setup()
    renderPayment()

    await user.click(screen.getByRole('button', { name: /Bayar Rp/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Pilih metode pembayaran.')
    expect(paymentMocks.mutate).not.toHaveBeenCalled()
  })

  it('mencegah double-submit setelah request pembayaran dimulai', async () => {
    const user = userEvent.setup()
    renderPayment()

    await user.click(screen.getByText('Transfer Bank'))
    const submit = screen.getByRole('button', { name: /Bayar Rp/ })
    await user.dblClick(submit)

    expect(paymentMocks.mutate).toHaveBeenCalledOnce()
    expect(paymentMocks.mutate).toHaveBeenCalledWith({
      payment_method: 'BANK_TRANSFER',
    })
    expect(screen.getByRole('button', { name: 'Memproses pembayaran...' })).toBeDisabled()
  })

  it('tidak menyediakan aksi pembayaran ulang untuk transaksi PAID', () => {
    paymentMocks.status = 'PAID'
    renderPayment()

    expect(screen.getByText('Pembayaran sudah lunas')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Bayar Rp/ })).not.toBeInTheDocument()
    expect(paymentMocks.mutate).not.toHaveBeenCalled()
  })
})

