import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  UserRoundPlusIcon,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { FormField } from '@/components/shared/form-field'
import { PageTransition } from '@/components/shared/page-transition'
import { PasswordInput } from '@/components/shared/password-input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { publicRoutes } from '@/constants/routes'
import { authApi } from '@/features/auth/api/auth-api'
import {
  type RegisterFormValues,
  registerSchema,
} from '@/features/auth/schemas/auth-schemas'
import { getApiErrorMessage } from '@/lib/api-error'

export function RegisterForm() {
  const navigate = useNavigate()

  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      address: '',
    },
  })

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: ({ user }) => {
      toast.success('Akun siswa berhasil dibuat. Silakan masuk.')
      void navigate(publicRoutes.login, {
        replace: true,
        state: { registeredEmail: user.email },
      })
    },
    onError: (error) => {
      setError('root', {
        message: getApiErrorMessage(
          error,
          'Pendaftaran belum berhasil. Periksa kembali data Anda.',
        ),
      })
    },
  })

  const onSubmit = handleSubmit((values) => {
    clearErrors('root')

    registerMutation.mutate({
      name: values.name,
      email: values.email,
      password: values.password,
      ...(values.phone ? { phone: values.phone } : {}),
      ...(values.address ? { address: values.address } : {}),
    })
  })

  return (
    <PageTransition className="w-full">
      <Badge variant="secondary">
        <UserRoundPlusIcon aria-hidden="true" />
        Pendaftaran khusus siswa
      </Badge>

      <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Mulai perjalanan belajar
      </h1>

      <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
        Buat akun siswa untuk mulai belajar mengemudi dengan lebih percaya diri.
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

        <FormField
          id="register-name"
          label="Nama lengkap"
          error={errors.name?.message}
        >
          <Input
            id="register-name"
            placeholder="Masukkan nama lengkap"
            autoComplete="name"
            autoFocus
            disabled={registerMutation.isPending}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            {...register('name')}
          />
        </FormField>

        <FormField
          id="register-email"
          label="Email"
          error={errors.email?.message}
        >
          <Input
            id="register-email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            disabled={registerMutation.isPending}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            {...register('email')}
          />
        </FormField>

        <FormField
          id="register-phone"
          label="Nomor telepon"
          error={errors.phone?.message}
          optional
        >
          <Input
            id="register-phone"
            type="tel"
            placeholder="081234567890"
            autoComplete="tel"
            disabled={registerMutation.isPending}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'register-phone-error' : undefined}
            {...register('phone')}
          />
        </FormField>

        <FormField
          id="register-address"
          label="Alamat"
          error={errors.address?.message}
          optional
        >
          <Textarea
            id="register-address"
            placeholder="Masukkan alamat Anda"
            autoComplete="street-address"
            disabled={registerMutation.isPending}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={
              errors.address ? 'register-address-error' : undefined
            }
            {...register('address')}
          />
        </FormField>

        <FormField
          id="register-password"
          label="Kata sandi"
          description="Gunakan minimal 8 karakter."
          error={errors.password?.message}
        >
          <PasswordInput
            id="register-password"
            placeholder="Buat kata sandi"
            autoComplete="new-password"
            disabled={registerMutation.isPending}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password
                ? 'register-password-error'
                : 'register-password-description'
            }
            {...register('password')}
          />
        </FormField>

        <FormField
          id="register-confirm-password"
          label="Konfirmasi kata sandi"
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="register-confirm-password"
            placeholder="Ulangi kata sandi"
            autoComplete="new-password"
            disabled={registerMutation.isPending}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword
                ? 'register-confirm-password-error'
                : undefined
            }
            {...register('confirmPassword')}
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full"
          disabled={registerMutation.isPending}
        >
          {registerMutation.isPending ? (
            <>
              <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
              Membuat akun...
            </>
          ) : (
            <>
              Buat akun siswa
              <ArrowRightIcon aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <Separator className="my-7" />

      <p className="text-center text-sm text-muted-foreground">
        Sudah memiliki akun?{' '}
        <Link
          to={publicRoutes.login}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </PageTransition>
  )
}
