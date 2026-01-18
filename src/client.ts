import {
  QueryGateHttpError,
  QueryGateValidationError,
  QueryGateUnauthorizedError,
  QueryGateForbiddenError,
  QueryGateNotFoundError,
  QueryGateCsrfMismatchError,
  QueryGateRateLimitError,
  QueryGateServerError,
  QueryGateServiceUnavailableError,
  QueryGateNetworkError,
  type ValidationErrors,
} from './errors'
import type { RequestState, QueryGateConfig } from './types'

/**
 * Build URL with query parameters from request state
 */
export function buildUrl(config: QueryGateConfig, state: RequestState): string {
  const baseUrl = config.baseUrl.replace(/\/$/, '')
  let path = `/${state.resource}`

  if (state.id !== undefined) {
    path += `/${state.id}`
  }

  if (state.action) {
    path += `/${state.action}`
  }

  const params = new URLSearchParams()

  // Check if this is a cursor navigation (cursor already contains filters/sorts in base64)
  const isCursorNavigation =
    state.pagination?.type === 'cursor' &&
    state.pagination.cursor !== undefined &&
    state.pagination.cursor !== null

  // When navigating with cursor, only send the cursor (it already has all query info)
  if (isCursorNavigation) {
    params.append('cursor', state.pagination!.cursor!)
    const queryString = params.toString()
    return `${baseUrl}${path}?${queryString}`
  }

  // Add filters (only for first page or paginate)
  for (const filter of state.filters) {
    params.append(`filter[${filter.field}][${filter.operator}]`, String(filter.value))
  }

  // Add sorts (format: field:direction, e.g., created_at:desc,title:asc)
  if (state.sorts.length > 0) {
    const sortValue = state.sorts.map((s) => `${s.field}:${s.direction}`).join(',')
    params.append('sort', sortValue)
  }

  // Add pagination based on type
  if (state.pagination) {
    if (state.pagination.type === 'paginate') {
      if (state.pagination.page !== undefined) {
        params.append('page', String(state.pagination.page))
      }
    }
    // For cursor type without cursor value (first page), no pagination param needed
  }

  const queryString = params.toString()
  return queryString ? `${baseUrl}${path}?${queryString}` : `${baseUrl}${path}`
}

/**
 * Build headers from config and request state
 */
export function buildHeaders(config: QueryGateConfig, state: RequestState): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...config.defaultHeaders,
    ...state.headers,
  }

  if (state.version) {
    headers['X-Query-Version'] = state.version
  }

  return headers
}

/**
 * Parse response body
 */
async function parseResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type')

  if (contentType?.includes('application/json')) {
    try {
      return await response.json()
    } catch {
      return null
    }
  }

  return await response.text()
}

/**
 * Check if body is a validation error response
 */
function isValidationErrorBody(body: unknown): body is ValidationErrors {
  return (
    typeof body === 'object' &&
    body !== null &&
    'message' in body &&
    'errors' in body &&
    typeof (body as ValidationErrors).errors === 'object'
  )
}

/**
 * Parse Retry-After header value
 * Laravel can return either seconds (integer) or HTTP-date
 */
function parseRetryAfter(response: Response): number | null {
  const retryAfter = response.headers.get('Retry-After')
  if (!retryAfter) return null

  // Try parsing as integer (seconds)
  const seconds = parseInt(retryAfter, 10)
  if (!isNaN(seconds)) {
    return seconds
  }

  // Try parsing as HTTP-date
  const date = Date.parse(retryAfter)
  if (!isNaN(date)) {
    const secondsUntil = Math.ceil((date - Date.now()) / 1000)
    return secondsUntil > 0 ? secondsUntil : null
  }

  return null
}

/**
 * Handle error response based on status code
 */
async function handleErrorResponse(response: Response): Promise<never> {
  const body = await parseResponseBody(response)

  switch (response.status) {
    case 401:
      throw new QueryGateUnauthorizedError(body)
    case 403:
      throw new QueryGateForbiddenError(body)
    case 404:
      throw new QueryGateNotFoundError(body)
    case 419:
      throw new QueryGateCsrfMismatchError(body)
    case 422:
      if (isValidationErrorBody(body)) {
        throw new QueryGateValidationError(body)
      }
      throw new QueryGateHttpError(response.status, response.statusText, body)
    case 429:
      throw new QueryGateRateLimitError(body, parseRetryAfter(response))
    case 500:
      throw new QueryGateServerError(body)
    case 503:
      throw new QueryGateServiceUnavailableError(body, parseRetryAfter(response))
    default:
      throw new QueryGateHttpError(response.status, response.statusText, body)
  }
}

/**
 * Execute HTTP request
 */
export async function executeRequest<T>(
  config: QueryGateConfig,
  state: RequestState,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: unknown
): Promise<T> {
  const url = buildUrl(config, state)
  const headers = buildHeaders(config, state)

  const fetchOptions: RequestInit = {
    ...config.defaultFetchOptions,
    ...state.fetchOptions,
    method,
    headers,
  }

  if (body !== undefined && method !== 'GET') {
    fetchOptions.body = JSON.stringify(body)
  }

  try {
    const response = await fetch(url, fetchOptions)

    if (!response.ok) {
      await handleErrorResponse(response)
    }

    const responseBody = await parseResponseBody(response)
    return responseBody as T
  } catch (error) {
    if (
      error instanceof QueryGateHttpError ||
      error instanceof QueryGateValidationError ||
      error instanceof QueryGateUnauthorizedError ||
      error instanceof QueryGateForbiddenError ||
      error instanceof QueryGateNotFoundError ||
      error instanceof QueryGateCsrfMismatchError ||
      error instanceof QueryGateRateLimitError ||
      error instanceof QueryGateServerError ||
      error instanceof QueryGateServiceUnavailableError
    ) {
      throw error
    }

    if (error instanceof Error) {
      throw new QueryGateNetworkError(error)
    }

    throw new QueryGateNetworkError(new Error('Unknown error occurred'))
  }
}
