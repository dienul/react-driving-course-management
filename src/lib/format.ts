import { APP_CURRENCY, APP_LOCALE } from '@/constants/app'

const emptyValue = '—'

export function formatCurrency(value: number) {
  return new Intl.NumberFormat(APP_LOCALE, {
    style: 'currency',
    currency: APP_CURRENCY,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(value: Date | string) {
  const date = typeof value === 'string' ? new Date(value) : value

  if (Number.isNaN(date.getTime())) {
    return emptyValue
  }

  return new Intl.DateTimeFormat(APP_LOCALE, {
    dateStyle: 'long',
  }).format(date)
}

export function formatTime(value: Date | string) {
  if (typeof value === 'string') {
    const timeMatch = value.match(/^(\d{1,2}):(\d{2})/)

    if (timeMatch) {
      return `${timeMatch[1].padStart(2, '0')}.${timeMatch[2]}`
    }
  }

  const date = typeof value === 'string' ? new Date(value) : value

  if (Number.isNaN(date.getTime())) {
    return emptyValue
  }

  return new Intl.DateTimeFormat(APP_LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(date)
    .replace(':', '.')
}

export function formatDateTime(value: Date | string) {
  const date = typeof value === 'string' ? new Date(value) : value

  if (Number.isNaN(date.getTime())) {
    return emptyValue
  }

  return `${formatDate(date)} pukul ${formatTime(date)}`
}
