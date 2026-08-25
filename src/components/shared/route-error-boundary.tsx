import { isRouteErrorResponse, useRouteError } from 'react-router'

import { ErrorScreen } from '@/components/shared/error-screen'

export function RouteErrorBoundary() {
  const error = useRouteError()

  if (isRouteErrorResponse(error) && error.status === 403) {
    return <ErrorScreen variant="forbidden" />
  }

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <ErrorScreen variant="not-found" />
  }

  return <ErrorScreen variant="unexpected" />
}
