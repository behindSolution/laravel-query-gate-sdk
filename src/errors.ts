/**
 * Base error class for Query Gate SDK
 */
export class QueryGateError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'QueryGateError'
    Object.setPrototypeOf(this, new.target.prototype)
  }
}

/**
 * HTTP error with status code and response body
 */
export class QueryGateHttpError extends QueryGateError {
  public readonly status: number
  public readonly statusText: string
  public readonly body: unknown

  constructor(status: number, statusText: string, body: unknown) {
    super(`HTTP ${status}: ${statusText}`)
    this.name = 'QueryGateHttpError'
    this.status = status
    this.statusText = statusText
    this.body = body
  }
}

/**
 * Validation error (422) with field-level errors
 */
export interface ValidationErrors {
  message: string
  errors: Record<string, string[]>
}

export class QueryGateValidationError extends QueryGateError {
  public readonly status: number = 422
  public readonly errors: Record<string, string[]>
  public readonly originalMessage: string

  constructor(body: ValidationErrors) {
    super(`Validation failed: ${body.message}`)
    this.name = 'QueryGateValidationError'
    this.originalMessage = body.message
    this.errors = body.errors
  }

  /**
   * Get all error messages for a specific field
   */
  getFieldErrors(field: string): string[] {
    return this.errors[field] ?? []
  }

  /**
   * Get the first error message for a specific field
   */
  getFirstFieldError(field: string): string | undefined {
    return this.errors[field]?.[0]
  }

  /**
   * Check if a specific field has errors
   */
  hasFieldError(field: string): boolean {
    return field in this.errors && this.errors[field]!.length > 0
  }

  /**
   * Get all fields that have errors
   */
  getErrorFields(): string[] {
    return Object.keys(this.errors)
  }
}

/**
 * Unauthorized error (401)
 */
export class QueryGateUnauthorizedError extends QueryGateError {
  public readonly status: number = 401
  public readonly body: unknown

  constructor(body: unknown) {
    super('Unauthorized: Authentication required')
    this.name = 'QueryGateUnauthorizedError'
    this.body = body
  }
}

/**
 * Forbidden error (403)
 */
export class QueryGateForbiddenError extends QueryGateError {
  public readonly status: number = 403
  public readonly body: unknown

  constructor(body: unknown) {
    super('Forbidden: Insufficient permissions')
    this.name = 'QueryGateForbiddenError'
    this.body = body
  }
}

/**
 * Not found error (404)
 */
export class QueryGateNotFoundError extends QueryGateError {
  public readonly status: number = 404
  public readonly body: unknown

  constructor(body: unknown) {
    super('Not found: Resource does not exist')
    this.name = 'QueryGateNotFoundError'
    this.body = body
  }
}

/**
 * CSRF token mismatch error (419)
 * Laravel returns this when CSRF token is invalid or expired
 */
export class QueryGateCsrfMismatchError extends QueryGateError {
  public readonly status: number = 419
  public readonly body: unknown

  constructor(body: unknown) {
    super('CSRF token mismatch: Token is invalid or expired')
    this.name = 'QueryGateCsrfMismatchError'
    this.body = body
  }
}

/**
 * Rate limit error (429)
 * Laravel throttle middleware returns this when rate limit is exceeded
 */
export class QueryGateRateLimitError extends QueryGateError {
  public readonly status: number = 429
  public readonly body: unknown
  public readonly retryAfter: number | null

  constructor(body: unknown, retryAfter: number | null = null) {
    const retryMessage = retryAfter ? ` Retry after ${retryAfter} seconds.` : ''
    super(`Rate limit exceeded: Too many requests.${retryMessage}`)
    this.name = 'QueryGateRateLimitError'
    this.body = body
    this.retryAfter = retryAfter
  }

  /**
   * Check if retry-after information is available
   */
  hasRetryAfter(): boolean {
    return this.retryAfter !== null
  }

  /**
   * Get the Date when retry is allowed
   */
  getRetryDate(): Date | null {
    if (this.retryAfter === null) return null
    return new Date(Date.now() + this.retryAfter * 1000)
  }
}

/**
 * Server error (500)
 * Internal server error from Laravel
 */
export class QueryGateServerError extends QueryGateError {
  public readonly status: number = 500
  public readonly body: unknown

  constructor(body: unknown) {
    super('Server error: An internal error occurred')
    this.name = 'QueryGateServerError'
    this.body = body
  }
}

/**
 * Service unavailable error (503)
 * Laravel maintenance mode or server overload
 */
export class QueryGateServiceUnavailableError extends QueryGateError {
  public readonly status: number = 503
  public readonly body: unknown
  public readonly retryAfter: number | null

  constructor(body: unknown, retryAfter: number | null = null) {
    super('Service unavailable: Server is temporarily unavailable')
    this.name = 'QueryGateServiceUnavailableError'
    this.body = body
    this.retryAfter = retryAfter
  }

  /**
   * Check if retry-after information is available
   */
  hasRetryAfter(): boolean {
    return this.retryAfter !== null
  }

  /**
   * Get the Date when service might be available
   */
  getRetryDate(): Date | null {
    if (this.retryAfter === null) return null
    return new Date(Date.now() + this.retryAfter * 1000)
  }
}

/**
 * Network error (connection failed, timeout, etc.)
 */
export class QueryGateNetworkError extends QueryGateError {
  public readonly originalError: Error

  constructor(originalError: Error) {
    super(`Network error: ${originalError.message}`)
    this.name = 'QueryGateNetworkError'
    this.originalError = originalError
  }
}

/**
 * Type guard to check if error is a QueryGate error
 */
export function isQueryGateError(error: unknown): error is QueryGateError {
  return error instanceof QueryGateError
}

/**
 * Type guard for HTTP errors
 */
export function isHttpError(error: unknown): error is QueryGateHttpError {
  return error instanceof QueryGateHttpError
}

/**
 * Type guard for validation errors
 */
export function isValidationError(error: unknown): error is QueryGateValidationError {
  return error instanceof QueryGateValidationError
}

/**
 * Type guard for unauthorized errors
 */
export function isUnauthorizedError(error: unknown): error is QueryGateUnauthorizedError {
  return error instanceof QueryGateUnauthorizedError
}

/**
 * Type guard for forbidden errors
 */
export function isForbiddenError(error: unknown): error is QueryGateForbiddenError {
  return error instanceof QueryGateForbiddenError
}

/**
 * Type guard for not found errors
 */
export function isNotFoundError(error: unknown): error is QueryGateNotFoundError {
  return error instanceof QueryGateNotFoundError
}

/**
 * Type guard for network errors
 */
export function isNetworkError(error: unknown): error is QueryGateNetworkError {
  return error instanceof QueryGateNetworkError
}

/**
 * Type guard for CSRF mismatch errors
 */
export function isCsrfMismatchError(error: unknown): error is QueryGateCsrfMismatchError {
  return error instanceof QueryGateCsrfMismatchError
}

/**
 * Type guard for rate limit errors
 */
export function isRateLimitError(error: unknown): error is QueryGateRateLimitError {
  return error instanceof QueryGateRateLimitError
}

/**
 * Type guard for server errors
 */
export function isServerError(error: unknown): error is QueryGateServerError {
  return error instanceof QueryGateServerError
}

/**
 * Type guard for service unavailable errors
 */
export function isServiceUnavailableError(error: unknown): error is QueryGateServiceUnavailableError {
  return error instanceof QueryGateServiceUnavailableError
}
