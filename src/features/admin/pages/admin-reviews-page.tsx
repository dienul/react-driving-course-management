import type { ColumnDef } from '@tanstack/react-table'
import { CalendarDaysIcon, MessageSquareQuoteIcon, StarIcon, UserRoundIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { PageTransition } from '@/components/shared/page-transition'
import { Card, CardContent } from '@/components/ui/card'
import { AdminOperationsTable } from '@/features/admin/components/admin-operations-table'
import { AdminPageHeader } from '@/features/admin/components/admin-page-header'
import {
  AdminErrorState,
  AdminPageSkeleton,
} from '@/features/admin/components/admin-resource-state'
import { useAdminTrainers } from '@/features/admin/hooks/use-admin'
import { useAdminReviews } from '@/features/admin/hooks/use-admin-finance'
import { TrainerReviewStars } from '@/features/trainer/components/trainer-review-stars'
import type { TrainerReceivedReview } from '@/features/trainer/types/review'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/format'

export function AdminReviewsPage() {
  const [trainerId, setTrainerId] = useState('ALL')
  const selectedTrainer =
    trainerId === 'ALL' ? undefined : Number(trainerId)
  const reviewsQuery = useAdminReviews(selectedTrainer)
  const trainersQuery = useAdminTrainers()
  const columns = useMemo<ColumnDef<TrainerReceivedReview>[]>(
    () => [
      { accessorKey: 'student_name', header: 'Siswa' },
      { accessorKey: 'trainer_name', header: 'Trainer' },
      {
        accessorKey: 'rating',
        header: 'Rating',
        cell: ({ row }) => <TrainerReviewStars rating={row.original.rating} />,
      },
      {
        accessorKey: 'feedback',
        header: 'Ulasan',
        cell: ({ row }) =>
          row.original.feedback ? (
            <span className="line-clamp-2 min-w-40">{row.original.feedback}</span>
          ) : (
            <span className="text-muted-foreground">Tanpa komentar</span>
          ),
      },
      {
        accessorKey: 'created_at',
        header: 'Tanggal',
        cell: ({ row }) => formatDate(row.original.created_at),
      },
    ],
    [],
  )

  if (reviewsQuery.isPending || trainersQuery.isPending) {
    return <AdminPageSkeleton />
  }
  const failure = reviewsQuery.isError ? reviewsQuery : trainersQuery
  if (failure.isError) {
    return (
      <AdminErrorState
        message={getApiErrorMessage(failure.error, 'Daftar ulasan trainer belum dapat dimuat.')}
        retry={() => void failure.refetch()}
      />
    )
  }

  const reviews = reviewsQuery.data!
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0
  const formattedAverage = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(average)

  return (
    <PageTransition>
      <AdminPageHeader
        eyebrow="Monitoring pengalaman siswa"
        title="Ulasan trainer"
        description="Pantau rating dan masukan siswa terhadap instruktur tanpa mengubah isi ulasan."
      />
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <Card className="gap-0">
          <CardContent>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <MessageSquareQuoteIcon className="size-4 text-primary" aria-hidden="true" />
              Total ulasan
            </p>
            <p className="mt-3 text-3xl font-extrabold">{reviews.length}</p>
          </CardContent>
        </Card>
        <Card className="gap-0">
          <CardContent>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <StarIcon className="size-4 text-warning" aria-hidden="true" />
              Rata-rata rating
            </p>
            <p className="mt-3 text-3xl font-extrabold">
              {reviews.length ? formattedAverage : '—'}
              <span className="ml-1 text-sm font-medium text-muted-foreground">/ 5</span>
            </p>
          </CardContent>
        </Card>
      </div>
      <AdminOperationsTable
        data={reviews}
        columns={columns}
        renderCard={(review) => (
          <Card className="gap-0">
            <CardContent>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{review.student_name}</h2>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UserRoundIcon className="size-3.5" aria-hidden="true" />
                    Trainer {review.trainer_name}
                  </p>
                </div>
                <TrainerReviewStars rating={review.rating} />
              </div>
              <p className="mt-4 rounded-2xl bg-muted/45 p-4 text-sm leading-7">
                {review.feedback ?? 'Siswa memberikan rating tanpa menambahkan komentar.'}
              </p>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
                {formatDate(review.updated_at)}
                {review.updated_at !== review.created_at ? ' · Diperbarui' : ''}
              </p>
            </CardContent>
          </Card>
        )}
        getStatus={(review) => String(review.rating)}
        statusOptions={[5, 4, 3, 2, 1].map((rating) => ({
          value: String(rating),
          label: `${rating} bintang`,
        }))}
        searchPlaceholder="Cari siswa, trainer, atau isi ulasan"
        emptyTitle="Belum ada ulasan trainer"
        emptyDescription="Rating dan masukan siswa akan muncul setelah sesi latihan selesai."
        filters={
          <div className="max-w-xs">
            <select
              value={trainerId}
              aria-label="Filter trainer ulasan"
              className="min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm"
              onChange={(event) => setTrainerId(event.target.value)}
            >
              <option value="ALL">Semua trainer</option>
              {(trainersQuery.data ?? []).map((trainer) => (
                <option key={trainer.user.id} value={trainer.user.id}>
                  {trainer.user.name}
                </option>
              ))}
            </select>
          </div>
        }
      />
    </PageTransition>
  )
}
