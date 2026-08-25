import {
  ArrowUpRightIcon,
  CalendarClockIcon,
  GraduationCapIcon,
  RouteIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from 'lucide-react'
import type { PropsWithChildren } from 'react'
import { Link } from 'react-router'

import { BrandLogo } from '@/components/shared/brand-logo'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { APP_NAME } from '@/constants/app'
import { publicRoutes } from '@/constants/routes'

const academyHighlights = [
  {
    icon: CalendarClockIcon,
    title: 'Jadwal lebih fleksibel',
    description: 'Atur sesi latihan sesuai waktu yang tersedia.',
  },
  {
    icon: RouteIcon,
    title: 'Perkembangan terarah',
    description: 'Pantau materi dan progres latihan Anda.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Instruktur terpercaya',
    description: 'Belajar bersama pelatih yang siap mendampingi.',
  },
] as const

export function PublicShell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <aside className="relative hidden overflow-hidden bg-primary px-12 py-10 text-primary-foreground lg:flex lg:min-h-screen lg:flex-col xl:px-20">
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-accent/15 blur-3xl" />

        <Link
          to={publicRoutes.login}
          className="relative inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          aria-label={`Beranda ${APP_NAME}`}
        >
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white/15">
            <GraduationCapIcon className="size-6" aria-hidden="true" />
          </div>
          <span className="text-lg font-extrabold tracking-tight">
            {APP_NAME}
          </span>
        </Link>

        <div className="relative my-auto max-w-xl py-20">
          <Badge className="border border-white/20 bg-white/10 text-white">
            <SparklesIcon aria-hidden="true" />
            Mulai perjalanan dengan percaya diri
          </Badge>

          <h1 className="balance-text mt-7 text-4xl leading-tight font-extrabold tracking-tight xl:text-5xl">
            Belajar mengemudi terasa lebih mudah ketika setiap langkah jelas.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-8 text-white/75">
            Satu tempat untuk mengatur jadwal, mengikuti latihan, dan melihat
            perkembangan kemampuan mengemudi Anda.
          </p>

          <div className="mt-12 grid gap-5">
            {academyHighlights.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/12">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-sm text-white/70">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-white/70">
          Pengalaman kursus yang nyaman, terarah, dan menyenangkan.
        </p>
      </aside>

      <div className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-12 lg:py-10 xl:px-20">
        <header className="flex items-center justify-between">
          <BrandLogo showDescription className="lg:hidden" />

          <span className="hidden text-sm text-muted-foreground lg:inline-flex">
            Platform kursus mengemudi
          </span>

          <Badge variant="outline" className="hidden sm:inline-flex">
            <ShieldCheckIcon aria-hidden="true" />
            Aman dan terpercaya
          </Badge>
        </header>

        <div className="mx-auto flex w-full max-w-md flex-1 items-center py-12">
          {children}
        </div>

        <Card className="mb-5 gap-0 border-0 bg-secondary/70 py-0 shadow-none lg:hidden">
          <CardContent className="flex items-center justify-between gap-4 px-4 py-4">
            <div>
              <p className="text-sm font-semibold text-secondary-foreground">
                Langkah kecil, progres yang nyata.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Semua perjalanan belajar dimulai dari sini.
              </p>
            </div>
            <ArrowUpRightIcon
              className="size-5 shrink-0 text-secondary-foreground"
              aria-hidden="true"
            />
          </CardContent>
        </Card>

        <footer className="safe-area-bottom text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {APP_NAME}. Belajar mengemudi dengan
          percaya diri.
        </footer>
      </div>
    </div>
  )
}
