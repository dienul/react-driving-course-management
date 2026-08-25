import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  getStudentPackageRoute,
  getStudentPaymentRoute,
  studentRoutes,
} from '@/constants/routes'
import { StudentPageHeader } from '@/features/student/components/student-page-header'
import {
  StudentErrorState,
  StudentPageSkeleton,
} from '@/features/student/components/student-resource-state'
import {
  useCreateEnrollment,
  useStudentPackage,
} from '@/features/student/hooks/use-student-course'
import { checkoutSchema } from '@/features/student/schemas/course-schemas'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/format'

export function CheckoutPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [submitError, setSubmitError] = useState<string>()
  const parsedCheckout = checkoutSchema.safeParse({
    package_id: searchParams.get('packageId'),
  })
  const packageId = parsedCheckout.success
    ? parsedCheckout.data.package_id
    : undefined
  const packageQuery = useStudentPackage(packageId)
  const enrollmentMutation = useCreateEnrollment()

  if (!packageId) {
    return (
      <StudentErrorState
        message="Pilih paket kursus terlebih dahulu sebelum melanjutkan checkout."
        retry={() => void navigate(studentRoutes.packages)}
      />
    )
  }

  if (packageQuery.isPending) return <StudentPageSkeleton cards={1} />

  if (packageQuery.isError) {
    return (
      <StudentErrorState
        message={getApiErrorMessage(packageQuery.error, 'Ringkasan paket belum dapat dimuat.')}
        retry={() => void packageQuery.refetch()}
      />
    )
  }

  const coursePackage = packageQuery.data

  function handleCheckout() {
    if (enrollmentMutation.isPending) return
    setSubmitError(undefined)

    enrollmentMutation.mutate(
      { package_id: coursePackage.id },
      {
        onSuccess: ({ enrollment, payment }) => {
          toast.success('Pendaftaran berhasil dibuat. Lanjutkan pembayaran.')
          void navigate(getStudentPaymentRoute(payment.id), {
            state: { enrollmentId: enrollment.id },
          })
        },
        onError: (error) => {
          setSubmitError(
            getApiErrorMessage(error, 'Pendaftaran belum dapat dibuat. Silakan coba lagi.'),
          )
        },
      },
    )
  }

  return (
    <PageTransition className="mx-auto max-w-3xl">
      <Button asChild className="mb-5 px-0 hover:bg-transparent" variant="ghost">
        <Link to={getStudentPackageRoute(coursePackage.id)}>
          <ArrowLeftIcon aria-hidden="true" /> Kembali ke detail paket
        </Link>
      </Button>
      <StudentPageHeader
        eyebrow="Konfirmasi pendaftaran"
        title="Checkout paket kursus"
        description="Periksa detail paket sebelum membuat pendaftaran dan melanjutkan pembayaran."
      />

      <Card className="mt-7 gap-0">
        <CardContent>
          <h2 className="text-lg font-bold">Ringkasan pesanan</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Paket kursus</dt>
              <dd className="text-right font-semibold">{coursePackage.name}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Level</dt>
              <dd className="font-semibold">
                {coursePackage.level === 'PEMULA' ? 'Pemula' : 'Dasar'}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted-foreground">Durasi latihan</dt>
              <dd className="font-semibold">
                {coursePackage.total_hours} jam ·{' '}
                {Math.ceil(coursePackage.total_hours / 2)} sesi
              </dd>
            </div>
          </dl>

          <Separator className="my-6" />
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold">Total pembayaran</span>
            <span className="text-xl font-extrabold text-primary">
              {formatCurrency(coursePackage.price)}
            </span>
          </div>

          {submitError ? (
            <div
              className="mt-5 flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
              role="alert"
            >
              <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {submitError}
            </div>
          ) : null}

          <Button
            className="mt-6 w-full"
            size="lg"
            disabled={enrollmentMutation.isPending}
            onClick={handleCheckout}
          >
            {enrollmentMutation.isPending ? (
              <>
                <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
                Membuat pendaftaran...
              </>
            ) : (
              <>
                Lanjutkan pembayaran <ArrowRightIcon aria-hidden="true" />
              </>
            )}
          </Button>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheckIcon className="size-4 text-success" aria-hidden="true" />
            Harga ditentukan otomatis berdasarkan paket yang dipilih.
          </p>
        </CardContent>
      </Card>
    </PageTransition>
  )
}
