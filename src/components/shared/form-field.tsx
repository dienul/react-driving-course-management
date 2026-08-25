import { cloneElement, isValidElement } from 'react'
import type { PropsWithChildren } from 'react'

import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface FormFieldProps extends PropsWithChildren {
  className?: string
  description?: string
  error?: string
  id: string
  label: string
  optional?: boolean
}

export function FormField({
  children,
  className,
  description,
  error,
  id,
  label,
  optional = false,
}: FormFieldProps) {
  const describedBy = error
    ? `${id}-error`
    : description
      ? `${id}-description`
      : undefined
  const accessibleChildren = isValidElement<{
    'aria-describedby'?: string
    'aria-invalid'?: boolean
  }>(children)
    ? cloneElement(children, {
        'aria-describedby': children.props['aria-describedby'] ?? describedBy,
        'aria-invalid': children.props['aria-invalid'] ?? (error ? true : undefined),
      })
    : children

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={id}>
        {label}
        {optional ? (
          <span className="text-xs font-normal text-muted-foreground">
            (opsional)
          </span>
        ) : null}
      </Label>

      {accessibleChildren}

      {error ? (
        <p id={`${id}-error`} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : description ? (
        <p id={`${id}-description`} className="text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  )
}
