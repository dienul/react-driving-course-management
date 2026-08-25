import {
  ArrowRightIcon,
  CircleCheckIcon,
  ConstructionIcon,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getDashboardRoute } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'

interface PortalPlaceholderPageProps {
  description: string
  icon: LucideIcon
  title: string
}

export function PortalPlaceholderPage({
  description,
  icon: Icon,
  title,
}: PortalPlaceholderPageProps) {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return (
    <PageTransition>
      <Badge variant="secondary">
        <ConstructionIcon aria-hidden="true" />
        Area portal tersedia
      </Badge>

      <h1 className="mt-4 text-2xl font-extrabold tracking-tight md:text-3xl">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
        {description}
      </p>

      <Card className="mt-8 gap-0 py-0">
        <CardContent className="px-5 py-8 md:px-8 md:py-10">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Icon className="size-7" aria-hidden="true" />
          </div>

          <h2 className="mt-6 text-lg font-bold">Fitur sedang disiapkan</h2>
          <p className="mt-2 max-w-xl text-sm leading-7 text-muted-foreground">
            Halaman {title.toLowerCase()} sudah tersedia di dalam portal. Data
            dan fitur operasional akan dihubungkan pada tahap pengembangan
            berikutnya.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
            <CircleCheckIcon className="size-3.5" aria-hidden="true" />
            Akses {user.role} tervalidasi
          </div>

          <div className="mt-7">
            <Button asChild variant="secondary">
              <Link to={getDashboardRoute(user.role)}>
                Kembali ke dashboard
                <ArrowRightIcon aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  )
}
