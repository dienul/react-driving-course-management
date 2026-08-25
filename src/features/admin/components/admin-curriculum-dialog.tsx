import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, LoaderCircleIcon, PlusIcon, SaveIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { FormField } from '@/components/shared/form-field'
import { ResponsiveDialog } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  useSaveAdminMaterial,
  useSaveAdminSubMaterial,
} from '@/features/admin/hooks/use-admin'
import {
  type AdminMaterialFormValues,
  adminMaterialSchema,
} from '@/features/admin/schemas/admin-schemas'
import type {
  AdminMaterial,
  AdminSubMaterial,
} from '@/features/admin/types/admin'
import { getApiErrorMessage } from '@/lib/api-error'

export function AdminCurriculumDialog({
  open,
  onOpenChange,
  parent,
  item,
  defaultSequence,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  parent?: AdminMaterial
  item?: AdminMaterial | AdminSubMaterial
  defaultSequence: number
}) {
  const isSubMaterial = Boolean(parent)
  const materialMutation = useSaveAdminMaterial(parent ? undefined : item?.id)
  const subMaterialMutation = useSaveAdminSubMaterial(parent?.id ?? 0, item?.id)
  const mutation = isSubMaterial ? subMaterialMutation : materialMutation
  const label = isSubMaterial ? 'submateri' : 'materi'
  const {
    clearErrors,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<AdminMaterialFormValues>({
    resolver: zodResolver(adminMaterialSchema),
    defaultValues: {
      name: item?.name ?? '',
      description: item?.description ?? '',
      sequence: item?.sequence ?? defaultSequence,
    },
  })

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
            `${label[0].toUpperCase()}${label.slice(1)} berhasil ${item ? 'diperbarui' : 'ditambahkan'}.`,
          )
          onOpenChange(false)
        },
        onError: (error) => {
          setError('root', {
            message: getApiErrorMessage(error, `${label} belum dapat disimpan.`),
          })
        },
      },
    )
  })

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={close}
      title={`${item ? 'Ubah' : 'Tambah'} ${label}`}
      description={
        parent
          ? `Atur submateri di dalam ${parent.name}.`
          : 'Atur materi utama dalam kurikulum kursus mengemudi.'
      }
    >
      <form className="space-y-5" onSubmit={submit} noValidate>
        <FormField
          id="admin-curriculum-name"
          label={`Nama ${label}`}
          error={errors.name?.message}
        >
          <Input
            id="admin-curriculum-name"
            disabled={mutation.isPending}
            maxLength={200}
            aria-invalid={Boolean(errors.name)}
            data-dialog-initial-focus
            {...register('name')}
          />
        </FormField>

        <FormField
          id="admin-curriculum-sequence"
          label="Nomor urut"
          error={errors.sequence?.message}
        >
          <Input
            id="admin-curriculum-sequence"
            type="number"
            min={1}
            step={1}
            disabled={mutation.isPending}
            aria-invalid={Boolean(errors.sequence)}
            {...register('sequence', { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          id="admin-curriculum-description"
          label="Deskripsi"
          optional
          error={errors.description?.message}
        >
          <Textarea
            id="admin-curriculum-description"
            maxLength={2000}
            disabled={mutation.isPending}
            {...register('description')}
          />
        </FormField>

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
            ) : item ? (
              <><SaveIcon aria-hidden="true" /> Simpan perubahan</>
            ) : (
              <><PlusIcon aria-hidden="true" /> Tambah {label}</>
            )}
          </Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
