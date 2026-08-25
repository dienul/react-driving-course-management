import {
  AUTH_FORBIDDEN_EVENT,
  AUTH_UNAUTHORIZED_EVENT,
} from '@/constants/auth'

type AuthEventName =
  | typeof AUTH_UNAUTHORIZED_EVENT
  | typeof AUTH_FORBIDDEN_EVENT

function dispatchAuthEvent(eventName: AuthEventName) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(eventName))
  }
}

export function dispatchUnauthorizedEvent() {
  dispatchAuthEvent(AUTH_UNAUTHORIZED_EVENT)
}

export function dispatchForbiddenEvent() {
  dispatchAuthEvent(AUTH_FORBIDDEN_EVENT)
}

export function subscribeToAuthEvent(
  eventName: AuthEventName,
  listener: () => void,
) {
  if (typeof window === 'undefined') {
    return () => undefined
  }

  window.addEventListener(eventName, listener)

  return () => {
    window.removeEventListener(eventName, listener)
  }
}
