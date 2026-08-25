import { z } from 'zod'

export const routeIdSchema = z.coerce.number().int().positive()

export const checkoutSchema = z.object({
  package_id: z.coerce.number().int().positive('Pilih paket kursus yang valid.'),
})

export const paymentSchema = z.object({
  payment_method: z.enum(['BANK_TRANSFER', 'CASH'], {
    error: 'Pilih metode pembayaran.',
  }),
})

export type CheckoutFormValues = z.infer<typeof checkoutSchema>
export type PaymentFormValues = z.infer<typeof paymentSchema>
