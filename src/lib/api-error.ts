import { isAxiosError } from 'axios'

import type { ApiErrorResponse } from '@/types/api'

const translatedMessages: Record<string, string> = {
  'invalid email or password':
    'Email atau kata sandi yang Anda masukkan tidak sesuai.',
  'invalid credentials': 'Email atau kata sandi yang Anda masukkan tidak sesuai.',
  'user account is inactive':
    'Akun Anda sedang tidak aktif. Silakan hubungi administrator.',
  'email already registered':
    'Email tersebut sudah terdaftar. Silakan gunakan email lain.',
  'email already exists': 'Email tersebut sudah terdaftar. Silakan gunakan email lain.',
  'invalid request': 'Data yang dikirim belum sesuai. Periksa kembali formulir.',
  'invalid input': 'Data yang dimasukkan belum sesuai. Periksa kembali formulir.',
  'authentication required': 'Sesi Anda telah berakhir. Silakan masuk kembali.',
  'missing or invalid bearer token':
    'Sesi Anda telah berakhir. Silakan masuk kembali.',
  'invalid or expired token':
    'Sesi Anda telah berakhir. Silakan masuk kembali.',
  'student already has an active enrollment':
    'Anda sudah memiliki course aktif. Selesaikan course tersebut sebelum mendaftar paket baru.',
  'active enrollment already exists':
    'Anda sudah memiliki course aktif. Selesaikan course tersebut sebelum mendaftar paket baru.',
  'payment has already been processed':
    'Pembayaran ini sudah pernah diproses dan tidak dapat dibayar kembali.',
  'payment already processed':
    'Pembayaran ini sudah pernah diproses dan tidak dapat dibayar kembali.',
  'student does not have an active enrollment':
    'Anda belum memiliki course aktif. Aktifkan paket kursus sebelum booking jadwal.',
  'trainer already has an overlapping training session':
    'Jadwal tersebut baru saja diambil oleh siswa lain. Silakan pilih jadwal lain.',
  'availability overlaps an existing trainer schedule':
    'Jam ketersediaan bertabrakan dengan jadwal mengajar yang sudah ada. Pilih rentang waktu lain.',
  'trainer availability is not published or no longer available':
    'Jadwal trainer sudah tidak tersedia. Silakan pilih slot latihan lainnya.',
  'student already has an unfinished training session':
    'Anda masih memiliki sesi latihan yang belum selesai. Selesaikan atau ubah sesi tersebut terlebih dahulu.',
  'no purchased training sessions remain':
    'Seluruh sesi dalam paket kursus Anda sudah digunakan.',
  'at least one skill assessment is required before completion':
    'Simpan minimal satu penilaian kemampuan sebelum menyelesaikan sesi.',
  'a complete session evaluation is required before completion':
    'Lengkapi dan simpan evaluasi sebelum menyelesaikan sesi latihan.',
  'resource is not in the required state':
    'Status sesi sudah berubah sehingga tindakan ini tidak dapat dilakukan.',
  'resource already exists':
    'Jadwal tersebut sudah tidak tersedia. Silakan pilih jadwal lain.',
  'internal server error':
    'Terjadi kendala pada server. Silakan coba kembali beberapa saat lagi.',
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Terjadi kesalahan. Silakan coba kembali.',
) {
  if (!isAxiosError<ApiErrorResponse>(error)) {
    return fallback
  }

  if (!error.response) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi atau konfigurasi backend.'
  }

  const message = error.response.data?.message?.trim()

  if (message) {
    return translatedMessages[message.toLowerCase()] ?? message
  }

  if (error.response.status === 409) {
    return 'Data tersebut sudah digunakan. Silakan periksa kembali.'
  }

  if (error.response.status === 403) {
    return 'Anda tidak memiliki izin untuk melakukan tindakan ini.'
  }

  return fallback
}
