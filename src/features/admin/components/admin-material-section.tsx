import {
  BookOpenCheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  ListPlusIcon,
  LoaderCircleIcon,
  PencilIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AdminStatusAction } from '@/features/admin/components/admin-status-action'
import { AdminStatusBadge } from '@/features/admin/components/admin-status-badge'
import {
  useAdminMaterialStatus,
  useAdminSubMaterials,
  useAdminSubMaterialStatus,
} from '@/features/admin/hooks/use-admin'
import type {
  AdminMaterial,
  AdminSubMaterial,
} from '@/features/admin/types/admin'
import { getApiErrorMessage } from '@/lib/api-error'

function SubMaterialItem({
  material,
  subMaterial,
  onEdit,
}: {
  material: AdminMaterial
  subMaterial: AdminSubMaterial
  onEdit: (material: AdminMaterial, subMaterial: AdminSubMaterial) => void
}) {
  const statusMutation = useAdminSubMaterialStatus(material.id, subMaterial.id)

  return (
    <div className="rounded-2xl border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold">
            {material.sequence}.{subMaterial.sequence} {subMaterial.name}
          </h3>
          {subMaterial.description ? (
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {subMaterial.description}
            </p>
          ) : null}
        </div>
        <AdminStatusBadge status={subMaterial.status} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          aria-label={`Ubah submateri ${subMaterial.name}`}
          onClick={() => onEdit(material, subMaterial)}
        >
          <PencilIcon aria-hidden="true" /> Ubah
        </Button>
        <AdminStatusAction
          status={subMaterial.status}
          label={`submateri ${subMaterial.name}`}
          mutation={statusMutation}
        />
      </div>
    </div>
  )
}

export function AdminMaterialSection({
  material,
  initiallyOpen,
  onEditMaterial,
  onCreateSubMaterial,
  onEditSubMaterial,
}: {
  material: AdminMaterial
  initiallyOpen: boolean
  onEditMaterial: (material: AdminMaterial) => void
  onCreateSubMaterial: (material: AdminMaterial, nextSequence: number) => void
  onEditSubMaterial: (material: AdminMaterial, item: AdminSubMaterial) => void
}) {
  const subMaterialsQuery = useAdminSubMaterials(material.id)
  const statusMutation = useAdminMaterialStatus(material.id)
  const nextSequence =
    Math.max(0, ...(subMaterialsQuery.data?.map((item) => item.sequence) ?? [])) + 1

  return (
    <Card className="gap-0 py-0">
      <details className="group" open={initiallyOpen}>
        <summary className="flex cursor-pointer list-none flex-wrap items-start justify-between gap-4 px-4 py-5 sm:px-5 [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <BookOpenCheckIcon className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold sm:text-base">
                {material.sequence}. {material.name}
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                {subMaterialsQuery.data?.length ?? 0} submateri
                {material.description ? ` · ${material.description}` : ''}
              </span>
            </span>
          </span>
          <span className="flex items-center gap-2">
            <AdminStatusBadge status={material.status} />
            <ChevronDownIcon
              className="size-5 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </span>
        </summary>

        <CardContent className="border-t px-4 pt-4 pb-5 sm:px-5">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              aria-label={`Ubah materi ${material.name}`}
              onClick={() => onEditMaterial(material)}
            >
              <PencilIcon aria-hidden="true" /> Ubah materi
            </Button>
            <AdminStatusAction
              status={material.status}
              label={`materi ${material.name}`}
              mutation={statusMutation}
            />
            <Button
              size="sm"
              aria-label={`Tambah submateri ${material.name}`}
              onClick={() => onCreateSubMaterial(material, nextSequence)}
            >
              <ListPlusIcon aria-hidden="true" /> Tambah submateri
            </Button>
          </div>

          {subMaterialsQuery.isPending ? (
            <p className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <LoaderCircleIcon className="size-4 animate-spin" aria-hidden="true" />
              Memuat submateri...
            </p>
          ) : subMaterialsQuery.isError ? (
            <div className="rounded-xl bg-destructive/5 p-4">
              <p className="flex items-center gap-2 text-sm text-destructive">
                <CircleAlertIcon className="size-4" aria-hidden="true" />
                {getApiErrorMessage(
                  subMaterialsQuery.error,
                  'Daftar submateri belum dapat dimuat.',
                )}
              </p>
              <Button
                className="mt-3"
                size="sm"
                variant="outline"
                onClick={() => void subMaterialsQuery.refetch()}
              >
                Muat ulang
              </Button>
            </div>
          ) : subMaterialsQuery.data.length ? (
            <div className="grid gap-3 xl:grid-cols-2">
              {subMaterialsQuery.data.map((item) => (
                <SubMaterialItem
                  key={item.id}
                  material={material}
                  subMaterial={item}
                  onEdit={onEditSubMaterial}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
              Belum ada submateri untuk materi ini.
            </p>
          )}
        </CardContent>
      </details>
    </Card>
  )
}
