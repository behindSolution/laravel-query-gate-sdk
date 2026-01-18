// Main entry point
export {
  queryGate,
  createQueryGate,
  configureQueryGate,
  getQueryGateConfig,
  resetQueryGateConfig,
} from './query-gate'

// Builder classes
export { QueryGateBuilder, QueryGateBuilderWithId, ActionBuilderNoPayload, ActionBuilderWithPayload } from './builder'

// Types
export type {
  ResourceContract,
  ActionContract,
  FilterOperator,
  SortDirection,
  FilterDefinition,
  SortDefinition,
  RequestConfig,
  RequestState,
  QueryGateConfig,
  // Pagination types
  PaginationType,
  PaginatePaginationState,
  CursorPaginationState,
  PaginationState,
  PaginateResponse,
  CursorPaginateResponse,
} from './types'

// Errors
export {
  QueryGateError,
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
  // Type guards
  isQueryGateError,
  isHttpError,
  isValidationError,
  isUnauthorizedError,
  isForbiddenError,
  isNotFoundError,
  isCsrfMismatchError,
  isRateLimitError,
  isServerError,
  isServiceUnavailableError,
  isNetworkError,
} from './errors'

export type { ValidationErrors } from './errors'
