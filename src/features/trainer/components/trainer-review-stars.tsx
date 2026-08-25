import { StarHalfIcon, StarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

export function TrainerReviewStars({
  rating,
  size = 'default',
}: {
  rating: number
  size?: 'default' | 'large'
}) {
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
  }).format(rating)

  return (
    <div
      className="flex items-center gap-1"
      role="img"
      aria-label={`Rating ${formatted} dari 5 bintang`}
    >
      {[1, 2, 3, 4, 5].map((value) => {
        const isFull = rating >= value
        const isHalf = !isFull && rating >= value - 0.5
        const Icon = isHalf ? StarHalfIcon : StarIcon

        return (
          <Icon
            key={value}
            className={cn(
              size === 'large' ? 'size-6 sm:size-7' : 'size-4 sm:size-5',
              isFull || isHalf ? 'fill-warning text-warning' : 'text-border',
            )}
            aria-hidden="true"
          />
        )
      })}
    </div>
  )
}
