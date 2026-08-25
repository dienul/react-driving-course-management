import {
  ArrowRightIcon,
  CircleCheckIcon,
  LayoutDashboardIcon,
  ShieldCheckIcon,
} from 'lucide-react'

import { PageShell } from '@/components/layout/page-shell'
import { BrandLogo } from '@/components/shared/brand-logo'
import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { LogoutButton } from '@/features/auth/components/logout-button'
import { useAuth } from '@/hooks/use-auth'
import type { UserRole } from '@/types/common'

const roleContent: Record<
  UserRole,
  { description: string; label: string; nextStep: string }
> = {
  STUDENT: {
    label: 'Portal Siswa',
    description:
      'Akun siswa Anda sudah berhasil diverifikasi dan siap digunakan.',
    nextStep:
      'Dashboard dan navigasi siswa akan tersedia setelah layout portal dibuat.',
  },
  TRAINER: {
    label: 'Portal Trainer',
    description:
      'Akun trainer Anda sudah berhasil diverifikasi dan siap digunakan.',
    nextStep:
      'Dashboard dan navigasi trainer akan tersedia setelah layout portal dibuat.',
  },
  ADMIN: {
    label: 'Portal Admin',
    description:
      'Akun administrator Anda sudah berhasil diverifikasi dan siap digunakan.',
    nextStep:
      'Dashboard dan navigasi admin akan tersedia setelah layout portal dibuat.',
  },
}

export function RoleDashboardPlaceholderPage() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  const content = roleContent[user.role]

  return (
    <PageShell className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between gap-4">
        <BrandLogo showDescription />
        <LogoutButton />
      </header>

      <div className="mx-auto flex w-full max-w-3xl flex-1 items-center py-14">
        <PageTransition className="w-full">
          <Badge variant="success">
            <ShieldCheckIcon aria-hidden="true" />
            Sesi terautentikasi
          </Badge>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Halo, {user.name}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
            {content.description}
          </p>

          <Card className="mt-8 gap-0 py-0">
            <CardContent className="px-5 py-6 sm:px-7 sm:py-7">
              <div className="flex items-start gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <LayoutDashboardIcon className="size-6" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{content.label}</p>
                  <p className="mt-1 break-words text-sm text-muted-foreground">
                    {user.email}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
                    <CircleCheckIcon className="size-3.5" aria-hidden="true" />
                    Hak akses {user.role} tervalidasi
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-muted/70 px-4 py-3 text-sm leading-6 text-muted-foreground">
                <ArrowRightIcon
                  className="mt-1 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {content.nextStep}
              </div>
            </CardContent>
          </Card>
        </PageTransition>
      </div>
    </PageShell>
  )
}
