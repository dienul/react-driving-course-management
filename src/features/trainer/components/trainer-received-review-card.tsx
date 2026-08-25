import { CalendarDaysIcon, GraduationCapIcon, QuoteIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { TrainerReviewStars } from '@/features/trainer/components/trainer-review-stars'
import type { TrainerReceivedReview } from '@/features/trainer/types/review'
import { formatDate } from '@/lib/format'

function getStudentInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  return initials || 'S'
}

export function TrainerReceivedReviewCard({
  review,
}: {
  review: TrainerReceivedReview
}) {
  return (
    <Card className="gap-0">
      <CardContent>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-sm font-extrabold text-primary"
              aria-hidden="true"
            >
              {getStudentInitials(review.student_name)}
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold sm:text-base">
                {review.student_name}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <GraduationCapIcon className="size-3.5" aria-hidden="true" />
                Sesi #{review.training_session_id}
              </p>
            </div>
          </div>
          <TrainerReviewStars rating={review.rating} />
        </div>

        {review.feedback ? (
          <div className="mt-5 rounded-2xl bg-muted/45 p-4">
            <QuoteIcon className="size-4 text-primary" aria-hidden="true" />
            <p className="mt-2 text-sm leading-7">{review.feedback}</p>
          </div>
        ) : (
          <p className="mt-5 text-sm text-muted-foreground">
            Siswa memberikan rating tanpa menambahkan komentar.
          </p>
        )}

        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
          {formatDate(review.updated_at)}
          {review.updated_at !== review.created_at ? ' · Diperbarui' : ''}
        </p>
      </CardContent>
    </Card>
  )
}
