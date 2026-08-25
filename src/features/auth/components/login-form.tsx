import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  LogInIcon,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { FormField } from '@/components/shared/form-field'
import { PageTransition } from '@/components/shared/page-transition'
import { PasswordInput } from '@/components/shared/password-input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { getDashboardRoute, publicRoutes } from '@/constants/routes'
import {
  type LoginFormValues,
  loginSchema,
} from '@/features/auth/schemas/auth-schemas'
import { useAuth } from '@/hooks/use-auth'
import { getApiErrorMessage } from '@/lib/api-error'

interface LoginLocationState {
  from?: string
  registeredEmail?: string
}

export function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as LoginLocationState | null

  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: locationState?.registeredEmail ?? '',
      password: '',
    },
  })

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      const dashboardRoute = getDashboardRoute(user.role)
      const rolePrefix = dashboardRoute.replace('/dashboard', '')
      const intendedRoute = locationState?.from
      const destination = intendedRoute?.startsWith(`${rolePrefix}/`)
        ? intendedRoute
        : dashboardRoute

      toast.success(`Selamat datang, ${user.name}!`)
      void navigate(destination, { replace: true })
    },
    onError: (error) => {
      setError('root', {
        message: getApiErrorMessage(
          error,
          'Tidak dapat masuk. Periksa email dan kata sandi Anda.',
        ),
      })
    },
  })

  const onSubmit = handleSubmit((values) => {
    clearErrors('root')
    loginMutation.mutate(values)
  })

  return (
    <PageTransition className="w-full">
      <Badge variant="secondary">
        <LogInIcon aria-hidden="true" />
        Masuk ke akun Anda
      </Badge>

      <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Selamat datang kembali
      </h1>

      <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
        Masuk untuk melanjutkan perjalanan belajar mengemudi Anda.
      </p>

      <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
        {errors.root?.message ? (
          <div
            className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
            role="alert"
          >
            <CircleAlertIcon
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {errors.root.message}
          </div>
        ) : null}

        <FormField id="login-email" label="Email" error={errors.email?.message}>
          <Input
            id="login-email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            autoFocus
            disabled={loginMutation.isPending}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            {...register('email')}
          />
        </FormField>

        <FormField
          id="login-password"
          label="Kata sandi"
          error={errors.password?.message}
        >
          <PasswordInput
            id="login-password"
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
            disabled={loginMutation.isPending}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'login-password-error' : undefined
            }
            {...register('password')}
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? (
            <>
              <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
              Memeriksa akun...
            </>
          ) : (
            <>
              Masuk
              <ArrowRightIcon aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <Separator className="my-7" />

      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun siswa?{' '}
        <Link
          to={publicRoutes.register}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </PageTransition>
  )
}
