import { BookPlusIcon, SearchIcon } from 'lucide-react'
import { useState } from 'react'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AdminCurriculumDialog } from '@/features/admin/components/admin-curriculum-dialog'
import { AdminMaterialSection } from '@/features/admin/components/admin-material-section'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminEmptyState,
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminMaterials } from '@/features/admin/hooks/use-admin'
import type {
  AdminMaterial,
  AdminSubMaterial,
} from '@/features/admin/types/admin'
import { getApiErrorMessage } from '@/lib/api-error'
import type { RecordStatus } from '@/types/common'

interface CurriculumSelection {
  parent?: AdminMaterial
  item?: AdminMaterial | AdminSubMaterial
  sequence: number
}

export function AdminCurriculumPage() {
  const materialsQuery = useAdminMaterials()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'ALL' | RecordStatus>('ALL')
  const [selection, setSelection] = useState<CurriculumSelection>()
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  if (materialsQuery.isPending) return <AdminPageSkeleton />
  if (materialsQuery.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(
          materialsQuery.error,
          'Kurikulum kursus belum dapat dimuat.',
        )}
        retry={() => void materialsQuery.refetch()}
      />
    )
  }

  const materials = materialsQuery.data.filter((material) => {
    const matchesSearch = `${material.name} ${material.description ?? ''}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
    const matchesStatus = status === 'ALL' || material.status === status
    return matchesSearch && matchesStatus
  })
  const nextSequence =
    Math.max(0, ...materialsQuery.data.map((material) => material.sequence)) + 1

  function openDialog(value: CurriculumSelection) {
    setSelection(value)
    setIsDialogOpen(true)
  }

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Master data pembelajaran"
        title="Kurikulum kursus"
        description="Kelola urutan materi utama beserta submateri latihan mengemudi."
        action={
          <Button onClick={() => openDialog({ sequence: nextSequence })}>
            <BookPlusIcon aria-hidden="true" /> Tambah materi
          </Button>
        }
      />

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon
            className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="pl-11"
            value={search}
            placeholder="Cari materi kurikulum"
            aria-label="Cari materi kurikulum"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <select
          value={status}
          aria-label="Filter status materi"
          className="min-h-12 rounded-xl border border-border bg-surface px-4 text-sm sm:w-48"
          onChange={(event) => setStatus(event.target.value as 'ALL' | RecordStatus)}
        >
          <option value="ALL">Semua status</option>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Tidak aktif</option>
        </select>
      </div>

      <section className="mt-5 space-y-4" aria-label="Daftar materi dan submateri">
        {materials.length ? (
          materials.map((material, index) => (
            <AdminMaterialSection
              key={material.id}
              material={material}
              initiallyOpen={index === 0}
              onEditMaterial={(item) => openDialog({ item, sequence: item.sequence })}
              onCreateSubMaterial={(parent, sequence) =>
                openDialog({ parent, sequence })
              }
              onEditSubMaterial={(parent, item) =>
                openDialog({ parent, item, sequence: item.sequence })
              }
            />
          ))
        ) : (
          <AdminEmptyState
            title={search || status !== 'ALL' ? 'Materi tidak ditemukan' : 'Belum ada materi kursus'}
            description={
              search || status !== 'ALL'
                ? 'Coba ubah kata pencarian atau filter status materi.'
                : 'Tambahkan materi utama untuk mulai menyusun kurikulum mengemudi.'
            }
          />
        )}
      </section>

      <AdminCurriculumDialog
        key={`${selection?.parent?.id ?? 'material'}-${selection?.item?.id ?? 'new'}-${selection?.sequence ?? nextSequence}`}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        parent={selection?.parent}
        item={selection?.item}
        defaultSequence={selection?.sequence ?? nextSequence}
      />
    </PageTransition>
  )
}
