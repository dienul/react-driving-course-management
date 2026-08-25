import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, LoaderCircleIcon, SaveIcon, UserRoundPlusIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { FormField } from '@/components/shared/form-field'
import { PasswordInput } from '@/components/shared/password-input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  type CreateAdminTrainerFormValues,
  createAdminTrainerSchema,
  updateAdminTrainerSchema,
} from '@/features/admin/schemas/admin-schemas'
import type { AdminTrainer } from '@/features/admin/types/admin'

interface AdminTrainerFormProps {
  trainer?: AdminTrainer
  isPending: boolean
  error?: string
  onSubmit: (values: CreateAdminTrainerFormValues) => void
  onCancel: () => void
}

export function AdminTrainerForm({
  trainer,
  isPending,
  error,
  onSubmit,
  onCancel,
}: AdminTrainerFormProps) {
  const schema = trainer
    ? updateAdminTrainerSchema.extend({ password: z.string() })
    : createAdminTrainerSchema
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<CreateAdminTrainerFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: trainer?.user.name ?? '',
      email: trainer?.user.email ?? '',
      password: '',
      phone: trainer?.profile.phone ?? '',
      address: trainer?.profile.address ?? '',
      bio: trainer?.profile.bio ?? '',
    },
  })

  return (
    <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card className="gap-0">
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField id="admin-trainer-name" label="Nama lengkap" error={errors.name?.message}>
            <Input
              id="admin-trainer-name"
              disabled={isPending}
              maxLength={150}
              placeholder="Contoh: Pandu Pratama"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
          </FormField>

          <FormField id="admin-trainer-email" label="Email" error={errors.email?.message}>
            <Input
              id="admin-trainer-email"
              type="email"
              disabled={isPending}
              maxLength={255}
              placeholder="trainer@example.com"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
          </FormField>

          {!trainer ? (
            <FormField
              id="admin-trainer-password"
              label="Kata sandi"
              description="Minimal 8 karakter dan maksimal 72 byte."
              error={errors.password?.message}
            >
              <PasswordInput
                id="admin-trainer-password"
                disabled={isPending}
                maxLength={72}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                {...register('password')}
              />
            </FormField>
          ) : null}

          <FormField
            id="admin-trainer-phone"
            label="Nomor telepon"
            optional
            error={errors.phone?.message}
          >
            <Input
              id="admin-trainer-phone"
              disabled={isPending}
              maxLength={30}
              placeholder="081234567890"
              aria-invalid={Boolean(errors.phone)}
              {...register('phone')}
            />
          </FormField>

          <FormField
            id="admin-trainer-address"
            className="sm:col-span-2"
            label="Alamat"
            optional
            error={errors.address?.message}
          >
            <Textarea
              id="admin-trainer-address"
              disabled={isPending}
              maxLength={2000}
              aria-invalid={Boolean(errors.address)}
              {...register('address')}
            />
          </FormField>

          <FormField
            id="admin-trainer-bio"
            className="sm:col-span-2"
            label="Bio trainer"
            optional
            error={errors.bio?.message}
          >
            <Textarea
              id="admin-trainer-bio"
              disabled={isPending}
              maxLength={2000}
              placeholder="Ceritakan pengalaman dan spesialisasi mengajar trainer."
              aria-invalid={Boolean(errors.bio)}
              {...register('bio')}
            />
          </FormField>
        </CardContent>
      </Card>

      {error ? (
        <div
          className="flex gap-2 rounded-xl bg-destructive/5 p-4 text-sm text-destructive"
          role="alert"
        >
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      ) : null}

      <div className="grid gap-3 sm:flex sm:justify-end">
        <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <LoaderCircleIcon className="animate-spin" aria-hidden="true" />
              Menyimpan...
            </>
          ) : trainer ? (
            <>
              <SaveIcon aria-hidden="true" /> Simpan perubahan
            </>
          ) : (
            <>
              <UserRoundPlusIcon aria-hidden="true" /> Buat akun trainer
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
