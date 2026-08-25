import {
  ArrowRightIcon,
  ConstructionIcon,
  LogInIcon,
  UserRoundPlusIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { publicRoutes } from '@/constants/routes'

interface AuthPlaceholderProps {
  mode: 'login' | 'register'
}

export function AuthPlaceholder({ mode }: AuthPlaceholderProps) {
  const isLogin = mode === 'login'
  const Icon = isLogin ? LogInIcon : UserRoundPlusIcon

  return (
    <PageTransition className="w-full">
      <Badge variant="secondary">
        <ConstructionIcon aria-hidden="true" />
        Fondasi aplikasi siap
      </Badge>

      <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
        {isLogin ? 'Selamat datang kembali' : 'Mulai perjalanan belajar'}
      </h1>

      <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
        {isLogin
          ? 'Masuk untuk melanjutkan perjalanan belajar mengemudi Anda.'
          : 'Buat akun siswa dan siapkan langkah pertama menuju percaya diri di jalan.'}
      </p>

      <Card className="mt-8 gap-5 border-dashed bg-surface/85">
        <CardHeader className="gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Icon className="size-6" aria-hidden="true" />
          </div>
          <CardTitle className="text-lg">
            {isLogin ? 'Halaman masuk' : 'Pendaftaran akun siswa'}
          </CardTitle>
          <CardDescription>
            {isLogin
              ? 'Form masuk dan verifikasi akun akan tersedia pada tahap autentikasi.'
              : 'Form pendaftaran khusus siswa akan tersedia pada tahap autentikasi.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="rounded-xl bg-muted/70 px-4 py-3 text-sm leading-6 text-muted-foreground">
            Halaman ini merupakan placeholder Phase 1. Koneksi login belum
            diaktifkan.
          </div>
        </CardContent>
      </Card>

      <Separator className="my-7" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {isLogin ? 'Belum punya akun siswa?' : 'Sudah memiliki akun?'}
        </p>

        <Button asChild variant="secondary">
          <Link to={isLogin ? publicRoutes.register : publicRoutes.login}>
            {isLogin ? 'Lihat pendaftaran' : 'Kembali ke masuk'}
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </PageTransition>
  )
}
