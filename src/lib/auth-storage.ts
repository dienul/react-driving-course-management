import { ACCESS_TOKEN_STORAGE_KEY } from '@/constants/auth'
import {
  getStorageValue,
  removeStorageValue,
  setStorageValue,
} from '@/lib/storage'

export function getAccessToken() {
  return getStorageValue(ACCESS_TOKEN_STORAGE_KEY)
}

export function setAccessToken(token: string) {
  setStorageValue(ACCESS_TOKEN_STORAGE_KEY, token)
}

export function clearAccessToken() {
  removeStorageValue(ACCESS_TOKEN_STORAGE_KEY)
}
