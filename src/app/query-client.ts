import { QueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (isAxiosError(error) && error.response?.status) {
          const status = error.response.status

          if (status >= 400 && status < 500) {
            return false
          }
        }

        return failureCount < 1
      },
    },
    mutations: {
      retry: false,
    },
  },
})
