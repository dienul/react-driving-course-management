import { ArrowRightIcon, MessageSquareQuoteIcon } from 'lucide-react'
import { Link } from 'react-router'

import { PageTransition } from '@/components/shared/page-transition'
import { Button } from '@/components/ui/button'
import { trainerRoutes } from '@/constants/routes'
import { TrainerPageHeader } from '@/features/trainer/components/trainer-page-header'
import { TrainerReceivedReviewCard } from '@/features/trainer/components/trainer-received-review-card'
import {
  TrainerEmptyState,
  TrainerErrorState,
  TrainerPageSkeleton,
} from '@/features/trainer/components/trainer-resource-state'
import { TrainerReviewSummaryCard } from '@/features/trainer/components/trainer-review-summary-card'
import { useTrainerReviewSummary } from '@/features/trainer/hooks/use-trainer'
import { useTrainerReviews } from '@/features/trainer/hooks/use-trainer-reviews'
import { getApiErrorMessage } from '@/lib/api-error'

export function TrainerReviewsPage() {
  const reviewsQuery = useTrainerReviews()
  const summaryQuery = useTrainerReviewSummary()

  if (reviewsQuery.isPending || summaryQuery.isPending) {
    return <TrainerPageSkeleton cards={3} />
  }

  if (reviewsQuery.isError || summaryQuery.isError) {
    const failed = reviewsQuery.isError ? reviewsQuery : summaryQuery

    return (
      <TrainerErrorState
        message={getApiErrorMessage(
          failed.error,
          'Ulasan siswa belum dapat dimuat.',
        )}
        retry={() => void failed.refetch()}
      />
    )
  }

  const reviews = reviewsQuery.data

  return (
    <PageTransition className="mx-auto max-w-5xl">
      <TrainerPageHeader
        eyebrow="Umpan balik siswa"
        title="Ulasan trainer"
        description="Lihat rating, pengalaman siswa, dan masukan dari sesi latihan yang telah selesai."
      />

      <section className="mt-7" aria-label="Ringkasan rating trainer">
        <TrainerReviewSummaryCard summary={summaryQuery.data} reviews={reviews} />
      </section>

      <section className="mt-8" aria-labelledby="trainer-review-list-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="trainer-review-list-title" className="text-lg font-bold">
              Ulasan dari siswa
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Semua ulasan hanya dapat dilihat oleh trainer.
            </p>
          </div>
          {reviews.length ? (
            <span className="text-sm text-muted-foreground">
              {summaryQuery.data.total_reviews} ulasan
            </span>
          ) : null}
        </div>

        <div className="mt-5">
          {reviews.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {reviews.map((review) => (
                <TrainerReceivedReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <TrainerEmptyState
              icon={MessageSquareQuoteIcon}
              title="Belum ada ulasan siswa"
              description="Rating dan masukan akan muncul setelah siswa memberikan ulasan pada sesi latihan yang selesai."
              action={
                <Button asChild variant="outline">
                  <Link to={trainerRoutes.schedule}>
                    Lihat jadwal latihan <ArrowRightIcon aria-hidden="true" />
                  </Link>
                </Button>
              }
            />
          )}
        </div>
      </section>
    </PageTransition>
  )
}
