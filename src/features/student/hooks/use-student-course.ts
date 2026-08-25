import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { studentApi } from '@/features/student/api/student-api'
import type {
  CreateEnrollmentRequest,
  PayRequest,
} from '@/features/student/types/student'
import { studentKeys } from '@/lib/query-keys'

export function useStudentPackages() {
  return useQuery({ queryKey: studentKeys.packages(), queryFn: studentApi.getPackages })
}

export function useStudentPackage(id: number | undefined) {
  return useQuery({
    queryKey: studentKeys.package(id ?? 0),
    queryFn: () => studentApi.getPackage(id!),
    enabled: Boolean(id),
  })
}

export function useStudentEnrollments() {
  return useQuery({
    queryKey: studentKeys.enrollments(),
    queryFn: studentApi.getEnrollments,
  })
}

export function useStudentSessions(enabled = true) {
  return useQuery({
    queryKey: studentKeys.sessions(),
    queryFn: studentApi.getTrainingSessions,
    enabled,
  })
}

export function useStudentEnrollmentPayment(enrollmentId: number | undefined) {
  return useQuery({
    queryKey: studentKeys.enrollmentPayment(enrollmentId ?? 0),
    queryFn: () => studentApi.getEnrollmentPayment(enrollmentId!),
    enabled: Boolean(enrollmentId),
  })
}

export function useStudentPayment(paymentId: number | undefined) {
  return useQuery({
    queryKey: studentKeys.payment(paymentId ?? 0),
    queryFn: () => studentApi.findPayment(paymentId!),
    enabled: Boolean(paymentId),
  })
}

export function useStudentInvoices() {
  return useQuery({ queryKey: studentKeys.invoices(), queryFn: studentApi.getInvoices })
}

export function useStudentInvoice(id: number | undefined) {
  return useQuery({
    queryKey: studentKeys.invoice(id ?? 0),
    queryFn: () => studentApi.getInvoice(id!),
    enabled: Boolean(id),
  })
}

export function useStudentPaymentResult(paymentId: number | undefined) {
  return useQuery({
    queryKey: studentKeys.paymentResult(paymentId ?? 0),
    queryFn: () => studentApi.findPaymentResult(paymentId!),
    enabled: Boolean(paymentId),
  })
}

export function useCreateEnrollment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateEnrollmentRequest) =>
      studentApi.createEnrollment(payload),
    onSuccess: ({ enrollment, payment }) => {
      queryClient.setQueryData(
        studentKeys.enrollment(enrollment.id),
        enrollment,
      )
      queryClient.setQueryData(
        studentKeys.enrollmentPayment(enrollment.id),
        payment,
      )
      queryClient.setQueryData(studentKeys.payment(payment.id), {
        enrollment,
        payment,
      })
      void queryClient.invalidateQueries({ queryKey: studentKeys.enrollments() })
    },
  })
}

export function usePayStudentPayment(paymentId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: PayRequest) => studentApi.pay(paymentId, payload),
    onSuccess: (result) => {
      queryClient.setQueryData(studentKeys.payment(paymentId), {
        enrollment: result.enrollment,
        payment: result.payment,
      })
      queryClient.setQueryData(studentKeys.paymentResult(paymentId), result)
      queryClient.setQueryData(studentKeys.invoice(result.invoice.id), result.invoice)
      void queryClient.invalidateQueries({ queryKey: studentKeys.enrollments() })
      void queryClient.invalidateQueries({ queryKey: studentKeys.invoices() })
    },
  })
}
