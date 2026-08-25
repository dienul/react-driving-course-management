import type { StudentCertificate } from '@/features/student/types/progress'
import type { Invoice, Payment } from '@/features/student/types/student'
import type { TrainerReceivedReview } from '@/features/trainer/types/review'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

const base = '/api/v1/admin'

async function data<T>(path: string) {
  const response = await api.get<ApiResponse<T>>(`${base}/${path}`)
  return response.data.data
}

export const adminFinanceApi = {
  getPayments: () => data<Payment[]>('payments'),
  getPayment: (id: number) => data<Payment>(`payments/${id}`),
  getInvoices: () => data<Invoice[]>('invoices'),
  getInvoice: (id: number) => data<Invoice>(`invoices/${id}`),
  getReviews: () => data<TrainerReceivedReview[]>('trainer-reviews'),
  getTrainerReviews: (trainerId: number) =>
    data<TrainerReceivedReview[]>(`trainers/${trainerId}/reviews`),
  getCertificates: () => data<StudentCertificate[]>('certificates'),
  getCertificate: (id: number) =>
    data<StudentCertificate>(`certificates/${id}`),
}
