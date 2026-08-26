import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'

import { getApiErrorMessage } from '@/lib/api-error'
import type { ApiErrorResponse } from '@/types/api'

function apiError(status: number, message?: string) {
  const config = { headers: {} } as InternalAxiosRequestConfig
  const response: AxiosResponse<ApiErrorResponse> = {
    config,
    data: {
      success: false,
      message: message ?? '',
    },
    headers: {},
    status,
    statusText: 'Error',
  }

  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, undefined, response)
}

describe('getApiErrorMessage', () => {
  it.each([
    ['invalid email or password', 'Email atau kata sandi yang Anda masukkan tidak sesuai.'],
    ['payment has already been processed', 'Pembayaran ini sudah pernah diproses dan tidak dapat dibayar kembali.'],
    ['trainer already has an overlapping training session', 'Jadwal tersebut baru saja diambil oleh siswa lain. Silakan pilih jadwal lain.'],
    ['at least one skill assessment is required before completion', 'Simpan minimal satu penilaian kemampuan sebelum menyelesaikan sesi.'],
  ])('menerjemahkan error backend %s', (backend, expected) => {
    expect(getApiErrorMessage(apiError(409, backend))).toBe(expected)
  })

  it('memberikan pesan koneksi ketika response tidak tersedia', () => {
    const config = { headers: {} } as InternalAxiosRequestConfig
    expect(
      getApiErrorMessage(
        new AxiosError('Network Error', 'ERR_NETWORK', config),
      ),
    ).toBe(
      'Tidak dapat terhubung ke server. Periksa koneksi atau konfigurasi backend.',
    )
  })

  it('menggunakan fallback konflik ketika backend tidak memberi pesan', () => {
    expect(getApiErrorMessage(apiError(409), 'Fallback')).toBe(
      'Data tersebut sudah digunakan. Silakan periksa kembali.',
    )
  })

  it('menggunakan pesan izin lokal untuk response 403 tanpa pesan', () => {
    expect(getApiErrorMessage(apiError(403), 'Fallback')).toBe(
      'Anda tidak memiliki izin untuk melakukan tindakan ini.',
    )
  })
})

