import { useQuery } from '@tanstack/react-query'

import { adminFinanceApi } from '@/features/admin/api/admin-finance-api'
import { adminKeys } from '@/lib/query-keys'

export function useAdminPayments() {
  return useQuery({
    queryKey: adminKeys.payments(),
    queryFn: adminFinanceApi.getPayments,
  })
}

export function useAdminPayment(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.payment(id ?? 0),
    queryFn: () => adminFinanceApi.getPayment(id!),
    enabled: Boolean(id),
  })
}

export function useAdminInvoices() {
  return useQuery({
    queryKey: adminKeys.invoices(),
    queryFn: adminFinanceApi.getInvoices,
  })
}

export function useAdminInvoice(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.invoice(id ?? 0),
    queryFn: () => adminFinanceApi.getInvoice(id!),
    enabled: Boolean(id),
  })
}

export function useAdminReviews(trainerId?: number) {
  return useQuery({
    queryKey: adminKeys.reviews(trainerId),
    queryFn: () =>
      trainerId
        ? adminFinanceApi.getTrainerReviews(trainerId)
        : adminFinanceApi.getReviews(),
  })
}

export function useAdminCertificates() {
  return useQuery({
    queryKey: adminKeys.certificates(),
    queryFn: adminFinanceApi.getCertificates,
  })
}

export function useAdminCertificate(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.certificate(id ?? 0),
    queryFn: () => adminFinanceApi.getCertificate(id!),
    enabled: Boolean(id),
  })
}
