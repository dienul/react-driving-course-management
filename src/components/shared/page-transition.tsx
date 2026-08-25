import { motion, useReducedMotion } from 'motion/react'
import type { PropsWithChildren } from 'react'

import { cn } from '@/lib/utils'

interface PageTransitionProps extends PropsWithChildren {
  className?: string
}

export function PageTransition({ children, className }: PageTransitionProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}
