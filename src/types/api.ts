export interface ApiResponse<TData> {
  success: boolean
  message: string
  data: TData
}

export interface ApiValidationError {
  field?: string
  message: string
}

export interface ApiErrorResponse {
  success: false
  message: string
  errors?: ApiValidationError[] | Record<string, string[] | string> | string
}

export interface PaginationMeta {
  page: number
  per_page: number
  total: number
  total_pages: number
}

export interface PaginatedData<TItem> {
  items: TItem[]
  pagination: PaginationMeta
}
