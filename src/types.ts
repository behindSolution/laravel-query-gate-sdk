/**
 * Base action contract shape
 * Defines the HTTP method, optional payload, and response type
 */
export interface ActionContract {
  method: 'get' | 'post' | 'patch' | 'delete'
  payload?: unknown
  response: unknown
}

/**
 * Base resource contract shape
 * Each resource is defined by a single interface describing read, write, and custom actions
 */
export interface ResourceContract {
  get?: unknown
  create?: unknown
  update?: unknown
  actions?: Record<string, ActionContract>
}

/**
 * Filter operators supported by Laravel Query Gate
 */
export type FilterOperator =
  | 'eq'      // Equal to
  | 'neq'     // Not equal to
  | 'gt'      // Greater than
  | 'gte'     // Greater or equal
  | 'lt'      // Less than
  | 'lte'     // Less or equal
  | 'in'      // In array
  | 'not_in'  // Not in array
  | 'like'    // Pattern match
  | 'between' // Range

/**
 * Sort direction
 */
export type SortDirection = 'asc' | 'desc'

/**
 * Filter definition for query building
 */
export interface FilterDefinition {
  field: string
  operator: FilterOperator
  value: unknown
}

/**
 * Sort definition for query building
 */
export interface SortDefinition {
  field: string
  direction: SortDirection
}

/**
 * Request configuration
 */
export interface RequestConfig {
  baseUrl: string
  headers: Record<string, string>
  fetchOptions: RequestInit
}

/**
 * Internal request state
 */
export interface RequestState {
  resource: string
  id?: string | number
  filters: FilterDefinition[]
  sorts: SortDefinition[]
  pagination: {
    page?: number
    perPage?: number
  }
  version?: string
  action?: string
  headers: Record<string, string>
  fetchOptions: Partial<RequestInit>
}

/**
 * Helper type to check if a key exists in contract
 */
export type HasKey<T, K extends string> = K extends keyof T ? true : false

/**
 * Helper type to extract action names from contract
 */
export type ActionNames<T extends ResourceContract> = T['actions'] extends Record<string, ActionContract>
  ? keyof T['actions']
  : never

/**
 * Helper type to extract action contract by name
 */
export type ActionByName<T extends ResourceContract, K extends ActionNames<T>> = T['actions'] extends Record<
  string,
  ActionContract
>
  ? T['actions'][K]
  : never

/**
 * Helper type to check if action has payload
 */
export type ActionHasPayload<A extends ActionContract> = A['payload'] extends never
  ? false
  : A['payload'] extends undefined
    ? false
    : true

/**
 * SDK Configuration options
 */
export interface QueryGateConfig {
  baseUrl: string
  defaultHeaders?: Record<string, string>
  defaultFetchOptions?: Partial<RequestInit>
}
