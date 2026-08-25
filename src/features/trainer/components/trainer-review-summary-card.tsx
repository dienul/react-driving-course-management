import { MessageSquareHeartIcon, StarIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { TrainerReviewStars } from '@/features/trainer/components/trainer-review-stars'
import type { TrainerReceivedReview } from '@/features/trainer/types/review'
import type { TrainerReviewSummary } from '@/features/trainer/types/trainer'

export function TrainerReviewSummaryCard({
  summary,
  reviews,
}: {
  summary: TrainerReviewSummary
  reviews: TrainerReceivedReview[]
}) {
  const average = summary.total_reviews
    ? new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(summary.average_rating)
    : '—'

  return (
    <Card className="gap-0 overflow-hidden border-primary/20 bg-secondary/30">
      <CardContent className="grid gap-7 py-2 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <Badge variant="secondary">
            <MessageSquareHeartIcon aria-hidden="true" /> Ulasan siswa
          </Badge>
          <p className="mt-5 text-5xl font-extrabold tracking-tight sm:text-6xl">
            {average}
            <span className="ml-2 text-base font-medium text-muted-foreground">
              / 5
            </span>
          </p>
          <div className="mt-4">
            <TrainerReviewStars
              rating={summary.total_reviews ? summary.average_rating : 0}
              size="large"
            />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {summary.total_reviews
              ? `Berdasarkan ${summary.total_reviews} ulasan siswa`
              : 'Belum ada ulasan dari siswa'}
          </p>
        </div>

        <div className="space-y-3" aria-label="Distribusi rating siswa">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = reviews.filter((review) => review.rating === rating).length
            const percentage = reviews.length
              ? Math.round((count / reviews.length) * 100)
              : 0

            return (
              <div key={rating} className="flex items-center gap-3">
                <span className="flex w-9 items-center gap-1 text-xs font-semibold">
                  {rating}
                  <StarIcon className="size-3.5 fill-warning text-warning" aria-hidden="true" />
                </span>
                <div
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-border"
                  role="progressbar"
                  aria-label={`${rating} bintang: ${count} ulasan`}
                  aria-valuenow={percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-warning transition-[width] duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="w-7 text-right text-xs text-muted-foreground">
                  {count}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
