import { MessageSquareQuoteIcon, PencilIcon, StarIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { TrainerReviewDialog } from '@/features/student/components/trainer-review-dialog'
import { useStudentReview } from '@/features/student/hooks/use-student-progress'
import type { TrainingSession } from '@/features/student/types/student'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

export function TrainerReviewCard({
  session,
  trainerName,
}: {
  session: TrainingSession
  trainerName: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  const reviewQuery = useStudentReview(session.id)
  const review = reviewQuery.data ?? null

  return (
    <>
      <Card className="mt-5 gap-0">
        <CardContent>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold">Ulasan trainer</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {review?.trainer_name ?? trainerName}
              </p>
            </div>
            {!reviewQuery.isPending && !reviewQuery.isError ? (
              <Button size="sm" variant={review ? 'outline' : 'default'} onClick={() => setIsOpen(true)}>
                {review ? <PencilIcon aria-hidden="true" /> : <StarIcon aria-hidden="true" />}
                {review ? 'Ubah ulasan' : 'Beri ulasan'}
              </Button>
            ) : null}
          </div>

          {reviewQuery.isPending ? (
            <Skeleton className="mt-5 h-20 w-full" />
          ) : reviewQuery.isError ? (
            <div className="mt-4 rounded-xl bg-destructive/5 p-4">
              <p className="text-sm text-destructive">
                {getApiErrorMessage(reviewQuery.error, 'Ulasan belum dapat dimuat.')}
              </p>
              <Button className="mt-3" size="sm" variant="outline" onClick={() => void reviewQuery.refetch()}>
                Muat ulang ulasan
              </Button>
            </div>
          ) : review ? (
            <div className="mt-5 rounded-2xl bg-muted/45 p-4">
              <div className="flex items-center gap-1" aria-label={`Rating ${review.rating} dari 5 bintang`}>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <StarIcon
                    key={rating}
                    className={cn('size-5', rating <= review.rating ? 'fill-warning text-warning' : 'text-border')}
                    aria-hidden="true"
                  />
                ))}
              </div>
              {review.feedback ? (
                <p className="mt-3 text-sm leading-6">{review.feedback}</p>
              ) : null}
              <p className="mt-3 text-xs text-muted-foreground">
                Diperbarui {formatDate(review.updated_at)}
              </p>
            </div>
          ) : (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-dashed p-4">
              <MessageSquareQuoteIcon className="mt-0.5 size-5 text-primary" aria-hidden="true" />
              <p className="text-sm leading-6 text-muted-foreground">
                Bagikan pengalaman Anda agar trainer dapat terus memberikan latihan terbaik.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <TrainerReviewDialog
        key={review?.updated_at ?? 'new-review'}
        open={isOpen}
        onOpenChange={setIsOpen}
        sessionId={session.id}
        trainerName={review?.trainer_name ?? trainerName}
        review={review}
      />
    </>
  )
}
