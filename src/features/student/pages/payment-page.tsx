import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowRightIcon,
  BanknoteIcon,
  Building2Icon,
  CheckIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  getStudentPaymentSuccessRoute,
  studentRoutes,
} from '@/constants/routes'
import { paymentMethodLabels } from '@/constants/status'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import { PaymentStatusBadge } from '@/features/student/components/student-status-badge'
import {
  usePayStudentPayment,
  useStudentPayment,
} from '@/features/student/hooks/use-student-course'
import {
  type PaymentFormValues,
  paymentSchema,
  routeIdSchema,
} from '@/features/student/schemas/course-schemas'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

const paymentMethods = [
  {
    value: 'BANK_TRANSFER',
    icon: Building2Icon,
    description: 'Selesaikan pembayaran melalui transfer bank.',
  },
  {
    value: 'CASH',
    icon: BanknoteIcon,
    description: 'Lakukan pembayaran tunai di lokasi kursus.',
  },
] as const

export function PaymentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const parsedId = routeIdSchema.safeParse(id)
  const paymentId = parsedId.success ? parsedId.data : undefined
  const paymentQuery = useStudentPayment(paymentId)
  const paymentMutation = usePayStudentPayment(paymentId ?? 0)
  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    register,
    setError,
    watch,
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
  })
  const selectedMethod = watch('payment_method')

  if (!paymentId) {
    return (
      <StudentErrorState
        message="Pembayaran yang Anda buka tidak ditemukan."
        retry={() => void navigate(studentRoutes.course)}
      />
    )
  }

  if (paymentQuery.isPending) return <StudentPageSkeleton cards={2} />

  if (paymentQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(
          paymentQuery.error,
          'Data pembayaran tidak ditemukan atau belum dapat dimuat.',
        )}
        retry={() => void paymentQuery.refetch()}
      />
    )
  }

  const { enrollment, payment } = paymentQuery.data

  if (payment.status === 'PAID') {
    return (
      <PageTransition className="mx-auto max-w-3xl">
        <StudentPageHeader
          title="Pembayaran sudah lunas"
          description="Transaksi ini sudah berhasil dibayar dan tidak perlu diproses kembali."
        />
        <Card className="mt-7">
          <CardContent>
            <PaymentStatusBadge status={payment.status} />
            <p className="mt-4 text-2xl font-extrabold text-primary">
              {formatCurrency(payment.amount)}
            </p>
            <Button asChild className="mt-6">
              <Link to={getStudentPaymentSuccessRoute(payment.id)}>
                Lihat bukti pembayaran <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </PageTransition>
    )
  }

  const onSubmit = handleSubmit((values) => {
    if (paymentMutation.isPending) return
    clearErrors('root')

    paymentMutation.mutate(values, {
      onSuccess: () => {
        toast.success('Pembayaran berhasil dan course Anda sudah aktif.')
        void navigate(getStudentPaymentSuccessRoute(paymentId), {
          replace: true,
        })
      },
      onError: (error) => {
        setError('root', {
          message: getApiErrorMessage(
            error,
            'Pembayaran belum dapat diproses. Silakan coba lagi.',
          ),
        })
      },
    })
  })

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <StudentPageHeader
        eyebrow="Satu langkah lagi"
        title="Pembayaran kursus"
        description="Pilih metode pembayaran untuk mengaktifkan paket kursus Anda."
      />

      <form className="mt-7 space-y-5 pb-20 lg:pb-0" onSubmit={onSubmit} noValidate>
        <Card className="gap-0">
          <CardContent>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Kode pembayaran</p>
                <p className="mt-1 font-bold break-all">{payment.payment_code}</p>
              </div>
              <PaymentStatusBadge status={payment.status} />
            </div>
            <Separator className="my-5" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">{enrollment.package_name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {enrollment.total_hours} jam ·{' '}
                  {Math.ceil(enrollment.total_hours / 2)} sesi latihan
                </p>
              </div>
              <span className="text-lg font-extrabold whitespace-nowrap text-primary">
                {formatCurrency(payment.amount)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-0">
          <CardContent>
            <fieldset disabled={paymentMutation.isPending}>
              <legend className="text-lg font-bold">Metode pembayaran</legend>
              <p className="mt-2 text-sm text-muted-foreground">
                Pilih salah satu metode pembayaran yang tersedia.
              </p>

              <div className="mt-5 space-y-3">
                {paymentMethods.map(({ value, icon: Icon, description }) => {
                  const selected = selectedMethod === value

                  return (
                    <label
                      key={value}
                      className={cn(
                        'flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-colors',
                        selected
                          ? 'border-primary bg-secondary/50'
                          : 'border-border hover:border-primary/35',
                      )}
                    >
                      <input
                        type="radio"
                        value={value}
                        className="sr-only"
                        {...register('payment_method')}
                      />
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-bold">
                          {paymentMethodLabels[value]}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                          {description}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'mt-2 flex size-5 items-center justify-center rounded-full border',
                          selected
                            ? 'border-primary bg-primary text-white'
                            : 'border-input',
                        )}
                        aria-hidden="true"
                      >
                        {selected ? <CheckIcon className="size-3.5" /> : null}
                      </span>
                    </label>
                  )
                })}
              </div>

              {errors.payment_method?.message ? (
                <p className="mt-3 text-sm text-destructive" role="alert">
                  {errors.payment_method.message}
                </p>
              ) : null}
            </fieldset>

            {errors.root?.message ? (
              <div
                className="mt-5 flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
                role="alert"
              >
                <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {errors.root.message}
              </div>
            ) : null}

            <div className="fixed inset-x-0 bottom-[calc(5.1rem+env(safe-area-inset-bottom))] z-30 border-t border-border/75 bg-surface/95 px-4 py-3 backdrop-blur-xl lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <Button
                className="mx-auto flex w-full max-w-xl lg:max-w-none"
                size="lg"
                disabled={paymentMutation.isPending}
              >
              {paymentMutation.isPending ? (
                <>
                  <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
                  Memproses pembayaran...
                </>
              ) : (
                <>
                  Bayar {formatCurrency(payment.amount)}
                  <ArrowRightIcon aria-hidden="true" />
                </>
              )}
              </Button>
            </div>

            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheckIcon className="size-4 text-success" aria-hidden="true" />
              Jumlah pembayaran ditentukan oleh sistem.
            </p>
          </CardContent>
        </Card>
      </form>
    </PageTransition>
  )
}
