import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, LoaderCircleIcon, PackagePlusIcon, SaveIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { FormField } from '@/components/shared/form-field'
import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useSaveAdminPackage } from '@/features/admin/hooks/use-admin'
import {
  type AdminPackageFormValues,
  adminPackageSchema,
} from '@/features/admin/schemas/admin-schemas'
import type { AdminCoursePackage } from '@/features/admin/types/admin'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatCurrency } from '@/lib/format'

export function AdminPackageDialog({
  open,
  onOpenChange,
  coursePackage,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  coursePackage?: AdminCoursePackage
}) {
  const mutation = useSaveAdminPackage(coursePackage?.id)
  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setError,
    watch,
  } = useForm<AdminPackageFormValues>({
    resolver: zodResolver(adminPackageSchema),
    defaultValues: {
      name: coursePackage?.name ?? '',
      level: coursePackage?.level ?? 'PEMULA',
      total_hours: coursePackage?.total_hours ?? 6,
      price: coursePackage?.price ?? 0,
      description: coursePackage?.description ?? '',
    },
  })
  const totalHours = watch('total_hours')
  const price = watch('price')

  function close(nextOpen: boolean) {
    if (mutation.isPending) return
    if (!nextOpen) {
      reset()
      clearErrors()
    }
    onOpenChange(nextOpen)
  }

  const submit = handleSubmit((values) => {
    if (mutation.isPending) return
    clearErrors('root')
    mutation.mutate(
      { ...values, description: values.description || null },
      {
        onSuccess: () => {
          toast.success(
            coursePackage
              ? 'Paket kursus berhasil diperbarui.'
              : 'Paket kursus berhasil dibuat.',
          )
          onOpenChange(false)
        },
        onError: (error) => {
          setError('root', {
            message: getApiErrorMessage(error, 'Paket kursus belum dapat disimpan.'),
          })
        },
      },
    )
  })

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={close}
      title={coursePackage ? 'Ubah paket kursus' : 'Tambah paket kursus'}
      description="Atur nama, level, durasi, dan harga paket kursus mengemudi."
      className="sm:max-w-xl"
    >
      <form className="space-y-5" onSubmit={submit} noValidate>
        <FormField id="admin-package-name" label="Nama paket" error={errors.name?.message}>
          <Input
            id="admin-package-name"
            maxLength={150}
            disabled={mutation.isPending}
            placeholder="Contoh: Pemula 6 Jam"
            aria-invalid={Boolean(errors.name)}
            data-dialog-initial-focus
            {...register('name')}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="admin-package-level" label="Level" error={errors.level?.message}>
            <select
              id="admin-package-level"
              disabled={mutation.isPending}
              className="min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm"
              {...register('level')}
            >
              <option value="PEMULA">Pemula</option>
              <option value="DASAR">Dasar</option>
            </select>
          </FormField>

          <FormField
            id="admin-package-hours"
            label="Durasi kursus"
            error={errors.total_hours?.message}
          >
            <select
              id="admin-package-hours"
              disabled={mutation.isPending}
              className="min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm"
              {...register('total_hours', { valueAsNumber: true })}
            >
              {[6, 8, 10, 12].map((hours) => (
                <option key={hours} value={hours}>
                  {hours} jam · {hours / 2} sesi
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField id="admin-package-price" label="Harga paket" error={errors.price?.message}>
          <Input
            id="admin-package-price"
            type="number"
            min={1}
            step={1}
            disabled={mutation.isPending}
            aria-invalid={Boolean(errors.price)}
            {...register('price', { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          id="admin-package-description"
          label="Deskripsi"
          optional
          error={errors.description?.message}
        >
          <Textarea
            id="admin-package-description"
            maxLength={2000}
            disabled={mutation.isPending}
            {...register('description')}
          />
        </FormField>

        <div className="rounded-2xl bg-muted/50 p-4 text-sm">
          <p className="font-semibold">{Number(totalHours) / 2 || 0} sesi latihan</p>
          <p className="mt-1 text-muted-foreground">
            {Number.isFinite(price) && price > 0 ? formatCurrency(price) : 'Harga belum diisi'}
          </p>
        </div>

        {errors.root?.message ? (
          <div className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive" role="alert">
            <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => close(false)}>
            Batal
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <><LoaderCircleIcon className="animate-spin" aria-hidden="true" /> Menyimpan...</>
            ) : coursePackage ? (
              <><SaveIcon aria-hidden="true" /> Simpan perubahan</>
            ) : (
              <><PackagePlusIcon aria-hidden="true" /> Buat paket</>
            )}
          </Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
