import {
  ArrowLeftIcon,
  CircleAlertIcon,
  MapPinOffIcon,
  ShieldAlertIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageShell } from '@/components/layout/page-shell'
import { BrandLogo } from '@/components/shared/brand-logo'
import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getDashboardRoute, publicRoutes } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'

type ErrorScreenVariant = 'forbidden' | 'not-found' | 'unexpected'

const errorContent = {
  forbidden: {
    code: '403',
    icon: ShieldAlertIcon,
    title: 'Akses tidak diizinkan',
    description: 'Anda tidak memiliki izin untuk membuka halaman ini.',
  },
  'not-found': {
    code: '404',
    icon: MapPinOffIcon,
    title: 'Halaman tidak ditemukan',
    description:
      'Halaman yang Anda cari mungkin sudah dipindahkan atau alamatnya kurang tepat.',
  },
  unexpected: {
    code: 'Ups',
    icon: CircleAlertIcon,
    title: 'Terjadi kesalahan',
    description:
      'Kami belum dapat menampilkan halaman ini. Silakan coba kembali beberapa saat lagi.',
  },
} as const

interface ErrorScreenProps {
  variant: ErrorScreenVariant
}

export function ErrorScreen({ variant }: ErrorScreenProps) {
  const { user } = useAuth()
  const content = errorContent[variant]
  const Icon = content.icon
  const returnRoute = user ? getDashboardRoute(user.role) : publicRoutes.login
  const returnLabel = user ? 'Kembali ke dashboard' : 'Kembali ke halaman masuk'

  return (
    <PageShell className="flex min-h-screen flex-col">
      <Link
        to={returnRoute}
        className="w-fit rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        aria-label={returnLabel}
      >
        <BrandLogo showDescription />
      </Link>

      <div className="flex flex-1 items-center justify-center py-16">
        <PageTransition className="w-full max-w-lg">
          <Card className="gap-0 border-0 py-0 shadow-xl shadow-foreground/5">
            <CardContent className="px-6 py-10 text-center sm:px-12 sm:py-14">
              <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-secondary text-primary">
                <Icon className="size-9" aria-hidden="true" />
              </div>

              <Badge variant="secondary" className="mt-6">
                {content.code}
              </Badge>

              <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {content.title}
              </h1>

              <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                {content.description}
              </p>

              <Button asChild className="mt-8 w-full sm:w-auto">
                <Link to={returnRoute}>
                  <ArrowLeftIcon aria-hidden="true" />
                  {returnLabel}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </PageTransition>
      </div>
    </PageShell>
  )
}
