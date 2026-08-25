import type {
  CoursePackage,
  CreateEnrollmentRequest,
  EnrollmentCheckoutResult,
  Invoice,
  PayRequest,
  Payment,
  PaymentContext,
  PaymentResult,
  StudentEnrollment,
  TrainingSession,
} from '@/features/student/types/student'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

async function getData<T>(request: Promise<{ data: ApiResponse<T> }>) {
  const response = await request
  return response.data.data
}

export const studentApi = {
  getPackages: () =>
    getData(api.get<ApiResponse<CoursePackage[]>>('/api/v1/student/packages')),
  getPackage: (id: number) =>
    getData(api.get<ApiResponse<CoursePackage>>(`/api/v1/student/packages/${id}`)),
  createEnrollment: (payload: CreateEnrollmentRequest) =>
    getData(
      api.post<ApiResponse<EnrollmentCheckoutResult>>(
        '/api/v1/student/enrollments',
        payload,
      ),
    ),
  getEnrollments: () =>
    getData(
      api.get<ApiResponse<StudentEnrollment[]>>('/api/v1/student/enrollments'),
    ),
  getEnrollment: (id: number) =>
    getData(
      api.get<ApiResponse<StudentEnrollment>>(`/api/v1/student/enrollments/${id}`),
    ),
  getEnrollmentPayment: (enrollmentId: number) =>
    getData(
      api.get<ApiResponse<Payment>>(
        `/api/v1/student/enrollments/${enrollmentId}/payment`,
      ),
    ),
  pay: (paymentId: number, payload: PayRequest) =>
    getData(
      api.post<ApiResponse<PaymentResult>>(
        `/api/v1/student/payments/${paymentId}/pay`,
        payload,
      ),
    ),
  getInvoices: () =>
    getData(api.get<ApiResponse<Invoice[]>>('/api/v1/student/invoices')),
  getInvoice: (id: number) =>
    getData(api.get<ApiResponse<Invoice>>(`/api/v1/student/invoices/${id}`)),
  getTrainingSessions: () =>
    getData(
      api.get<ApiResponse<TrainingSession[]>>(
        '/api/v1/student/training-sessions',
      ),
    ),
  async findPayment(paymentId: number): Promise<PaymentContext> {
    const enrollments = await studentApi.getEnrollments()
    const contexts = await Promise.all(
      enrollments.map(async (enrollment) => ({
        enrollment,
        payment: await studentApi.getEnrollmentPayment(enrollment.id),
      })),
    )
    const match = contexts.find(({ payment }) => payment.id === paymentId)

    if (!match) throw new Error('PAYMENT_NOT_FOUND')
    return match
  },
  async findPaymentResult(paymentId: number): Promise<PaymentResult> {
    const invoices = await studentApi.getInvoices()
    const invoice = invoices.find((item) => item.payment_id === paymentId)

    if (!invoice) throw new Error('PAYMENT_RESULT_NOT_FOUND')
    return {
      enrollment: invoice.enrollment,
      payment: invoice.payment,
      invoice,
    }
  },
}
