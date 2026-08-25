import {
  ArrowRightIcon,
  CircleCheckIcon,
  type LucideIcon,
  SparklesIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/hooks/use-auth'
import type { NavigationItem } from '@/types/navigation'

interface PortalDashboardProps {
  description: string
  featuredIcon: LucideIcon
  featuredLabel: string
  items: readonly NavigationItem[]
  roleLabel: string
}

export function PortalDashboard({
  description,
  featuredIcon: FeaturedIcon,
  featuredLabel,
  items,
  roleLabel,
}: PortalDashboardProps) {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return (
    <PageTransition>
      <section className="relative overflow-hidden rounded-3xl bg-primary px-5 py-7 text-primary-foreground shadow-xl shadow-primary/15 md:px-8 md:py-9">
        <div className="pointer-events-none absolute -top-16 -right-12 size-52 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-40 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative">
          <Badge className="border border-white/20 bg-white/10 text-white">
            <SparklesIcon aria-hidden="true" />
            {roleLabel}
          </Badge>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight md:text-4xl">
            Halo, {user.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 md:text-base">
            {description}
          </p>

          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-3 md:w-fit">
            <FeaturedIcon className="size-5 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold">{featuredLabel}</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="portal-quick-access-title" className="mt-9">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="portal-quick-access-title" className="text-lg font-bold">
              Akses cepat
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pilih area yang ingin Anda buka.
            </p>
          </div>

          <CircleCheckIcon
            className="hidden size-5 text-success sm:block"
            aria-hidden="true"
          />
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.path}
                to={item.path}
                className="group rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <Card className="h-full gap-0 py-0 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5">
                  <CardContent className="px-5 py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <ArrowRightIcon
                        className="mt-2 size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="mt-4 text-sm font-bold">{item.label}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {item.description ?? 'Buka halaman ini di portal Anda.'}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>
    </PageTransition>
  )
}
