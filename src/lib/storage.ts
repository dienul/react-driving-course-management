function canUseStorage() {
  return typeof window !== 'undefined' && 'localStorage' in window
}

export function getStorageValue(key: string) {
  if (!canUseStorage()) {
    return null
  }

  return window.localStorage.getItem(key)
}

export function setStorageValue(key: string, value: string) {
  if (canUseStorage()) {
    window.localStorage.setItem(key, value)
  }
}

export function removeStorageValue(key: string) {
  if (canUseStorage()) {
    window.localStorage.removeItem(key)
  }
}
