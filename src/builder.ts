import { executeRequest } from './client'
import type {
  ResourceContract,
  ActionContract,
  FilterOperator,
  SortDirection,
  RequestState,
  QueryGateConfig,
  PaginatePaginationState,
  CursorPaginationState,
} from './types'

/**
 * Helper type to extract action names from contract
 */
type ExtractActionNames<T extends ResourceContract> = T['actions'] extends Record<string, ActionContract>
  ? keyof T['actions'] & string
  : never

/**
 * Helper type to extract action contract by name
 */
type ExtractAction<T extends ResourceContract, K extends string> = T['actions'] extends Record<string, ActionContract>
  ? K extends keyof T['actions']
    ? T['actions'][K]
    : never
  : never

/**
 * Create initial request state
 */
function createInitialState(resource: string): RequestState {
  return {
    resource,
    filters: [],
    sorts: [],
    pagination: null,
    headers: {},
    fetchOptions: {},
  }
}

/**
 * Clone state immutably
 */
function cloneState(state: RequestState): RequestState {
  return {
    ...state,
    filters: [...state.filters],
    sorts: [...state.sorts],
    pagination: state.pagination ? { ...state.pagination } : null,
    headers: { ...state.headers },
    fetchOptions: { ...state.fetchOptions },
  }
}

/**
 * Action builder for actions without payload
 */
export class ActionBuilderNoPayload<TResponse> {
  constructor(
    private readonly config: QueryGateConfig,
    private readonly state: RequestState,
    private readonly method: 'get' | 'post' | 'patch' | 'delete'
  ) {}

  /**
   * Execute GET action
   */
  async get(): Promise<TResponse> {
    if (this.method !== 'get') {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not GET`)
    }
    return executeRequest<TResponse>(this.config, this.state, 'GET')
  }

  /**
   * Execute POST action without payload
   */
  async post(): Promise<TResponse> {
    if (this.method !== 'post') {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not POST`)
    }
    return executeRequest<TResponse>(this.config, this.state, 'POST')
  }

  /**
   * Execute PATCH action without payload
   */
  async patch(): Promise<TResponse> {
    if (this.method !== 'patch') {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not PATCH`)
    }
    return executeRequest<TResponse>(this.config, this.state, 'PATCH')
  }

  /**
   * Execute DELETE action
   */
  async delete(): Promise<TResponse> {
    if (this.method !== 'delete') {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not DELETE`)
    }
    return executeRequest<TResponse>(this.config, this.state, 'DELETE')
  }
}

/**
 * Action builder for actions with required payload
 */
export class ActionBuilderWithPayload<TPayload, TResponse> {
  constructor(
    private readonly config: QueryGateConfig,
    private readonly state: RequestState,
    private readonly method: 'get' | 'post' | 'patch' | 'delete'
  ) {}

  /**
   * Execute POST action with payload
   */
  async post(payload: TPayload): Promise<TResponse> {
    if (this.method !== 'post') {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not POST`)
    }
    return executeRequest<TResponse>(this.config, this.state, 'POST', payload)
  }

  /**
   * Execute PATCH action with payload
   */
  async patch(payload: TPayload): Promise<TResponse> {
    if (this.method !== 'patch') {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not PATCH`)
    }
    return executeRequest<TResponse>(this.config, this.state, 'PATCH', payload)
  }
}

/**
 * Resolve action builder type based on payload presence
 */
type ResolveActionBuilder<A extends ActionContract> = A['payload'] extends never
  ? ActionBuilderNoPayload<A['response']>
  : A['payload'] extends undefined
    ? ActionBuilderNoPayload<A['response']>
    : ActionBuilderWithPayload<A['payload'], A['response']>

/**
 * Builder with ID set - enables update, delete, and id-scoped actions
 */
export class QueryGateBuilderWithId<TContract extends ResourceContract> {
  constructor(
    private readonly config: QueryGateConfig,
    private readonly state: RequestState
  ) {}

  /**
   * Add a filter to the query
   */
  filter(field: string, operator: FilterOperator, value: unknown): QueryGateBuilderWithId<TContract> {
    const newState = cloneState(this.state)
    newState.filters.push({ field, operator, value })
    return new QueryGateBuilderWithId<TContract>(this.config, newState)
  }

  /**
   * Add sorting to the query
   */
  sort(field: string, direction: SortDirection = 'asc'): QueryGateBuilderWithId<TContract> {
    const newState = cloneState(this.state)
    newState.sorts.push({ field, direction })
    return new QueryGateBuilderWithId<TContract>(this.config, newState)
  }

  /**
   * Set API version header
   */
  version(version: string): QueryGateBuilderWithId<TContract> {
    const newState = cloneState(this.state)
    newState.version = version
    return new QueryGateBuilderWithId<TContract>(this.config, newState)
  }

  /**
   * Add a single header
   */
  header(key: string, value: string): QueryGateBuilderWithId<TContract> {
    const newState = cloneState(this.state)
    newState.headers[key] = value
    return new QueryGateBuilderWithId<TContract>(this.config, newState)
  }

  /**
   * Add multiple headers
   */
  headers(headers: Record<string, string>): QueryGateBuilderWithId<TContract> {
    const newState = cloneState(this.state)
    newState.headers = { ...newState.headers, ...headers }
    return new QueryGateBuilderWithId<TContract>(this.config, newState)
  }

  /**
   * Set fetch options
   */
  options(fetchOptions: Partial<RequestInit>): QueryGateBuilderWithId<TContract> {
    const newState = cloneState(this.state)
    newState.fetchOptions = { ...newState.fetchOptions, ...fetchOptions }
    return new QueryGateBuilderWithId<TContract>(this.config, newState)
  }

  /**
   * Get single resource by ID
   * Available only if 'get' exists in contract
   */
  get: TContract['get'] extends undefined
    ? never
    : TContract['get'] extends never
      ? never
      : () => Promise<
          TContract['get'] extends Array<infer U> ? U : TContract['get']
        > = (() => {
    return executeRequest(this.config, this.state, 'GET')
  }) as TContract['get'] extends undefined
    ? never
    : TContract['get'] extends never
      ? never
      : () => Promise<TContract['get'] extends Array<infer U> ? U : TContract['get']>

  /**
   * Update resource by ID (PATCH)
   * Available only if 'update' exists in contract
   */
  patch: TContract['update'] extends undefined
    ? never
    : TContract['update'] extends never
      ? never
      : (payload: TContract['update']) => Promise<TContract['get'] extends Array<infer U> ? U : TContract['get']> =
    ((payload: TContract['update']) => {
      return executeRequest(this.config, this.state, 'PATCH', payload)
    }) as TContract['update'] extends undefined
      ? never
      : TContract['update'] extends never
        ? never
        : (payload: TContract['update']) => Promise<TContract['get'] extends Array<infer U> ? U : TContract['get']>

  /**
   * Delete resource by ID
   */
  async delete(): Promise<void> {
    await executeRequest<void>(this.config, this.state, 'DELETE')
  }

  /**
   * Execute custom action on this resource
   */
  action<K extends ExtractActionNames<TContract>>(
    name: K
  ): ResolveActionBuilder<ExtractAction<TContract, K>> {
    const newState = cloneState(this.state)
    newState.action = name

    // We need to return the appropriate builder type
    // At runtime, we don't know if payload is required, so we use a union approach
    // The type system will enforce correct usage
    const actionContract = {} as ExtractAction<TContract, K>
    const method = actionContract.method ?? 'post'

    // Return appropriate builder based on payload type
    // TypeScript will narrow this based on the action contract
    return new ActionBuilderWithPayload(this.config, newState, method) as ResolveActionBuilder<
      ExtractAction<TContract, K>
    >
  }
}

/**
 * Main Query Gate builder
 * Provides a fluent API for building and executing queries
 */
export class QueryGateBuilder<TContract extends ResourceContract> {
  constructor(
    private readonly config: QueryGateConfig,
    private readonly state: RequestState
  ) {}

  /**
   * Set resource ID for single resource operations
   */
  id(id: string | number): QueryGateBuilderWithId<TContract> {
    const newState = cloneState(this.state)
    newState.id = id
    return new QueryGateBuilderWithId<TContract>(this.config, newState)
  }

  /**
   * Add a filter to the query
   */
  filter(field: string, operator: FilterOperator, value: unknown): QueryGateBuilder<TContract> {
    const newState = cloneState(this.state)
    newState.filters.push({ field, operator, value })
    return new QueryGateBuilder<TContract>(this.config, newState)
  }

  /**
   * Add sorting to the query
   */
  sort(field: string, direction: SortDirection = 'asc'): QueryGateBuilder<TContract> {
    const newState = cloneState(this.state)
    newState.sorts.push({ field, direction })
    return new QueryGateBuilder<TContract>(this.config, newState)
  }

  /**
   * Set standard pagination (Laravel paginate())
   * @param page - Page number (optional)
   */
  paginate(page?: number): QueryGateBuilder<TContract> {
    const newState = cloneState(this.state)
    const paginationState: PaginatePaginationState = {
      type: 'paginate',
    }
    if (page !== undefined) {
      paginationState.page = page
    }
    newState.pagination = paginationState
    return new QueryGateBuilder<TContract>(this.config, newState)
  }

  /**
   * Set cursor pagination (Laravel cursorPaginate())
   * @param cursor - Cursor string (optional, null for first page)
   */
  cursor(cursor?: string | null): QueryGateBuilder<TContract> {
    const newState = cloneState(this.state)
    const paginationState: CursorPaginationState = {
      type: 'cursor',
    }
    if (cursor !== undefined) {
      paginationState.cursor = cursor
    }
    newState.pagination = paginationState
    return new QueryGateBuilder<TContract>(this.config, newState)
  }

  /**
   * Set API version header
   */
  version(version: string): QueryGateBuilder<TContract> {
    const newState = cloneState(this.state)
    newState.version = version
    return new QueryGateBuilder<TContract>(this.config, newState)
  }

  /**
   * Add a single header
   */
  header(key: string, value: string): QueryGateBuilder<TContract> {
    const newState = cloneState(this.state)
    newState.headers[key] = value
    return new QueryGateBuilder<TContract>(this.config, newState)
  }

  /**
   * Add multiple headers
   */
  headers(headers: Record<string, string>): QueryGateBuilder<TContract> {
    const newState = cloneState(this.state)
    newState.headers = { ...newState.headers, ...headers }
    return new QueryGateBuilder<TContract>(this.config, newState)
  }

  /**
   * Set fetch options
   */
  options(fetchOptions: Partial<RequestInit>): QueryGateBuilder<TContract> {
    const newState = cloneState(this.state)
    newState.fetchOptions = { ...newState.fetchOptions, ...fetchOptions }
    return new QueryGateBuilder<TContract>(this.config, newState)
  }

  /**
   * Execute GET request to fetch resources
   * Available only if 'get' exists in contract
   */
  get: TContract['get'] extends undefined
    ? never
    : TContract['get'] extends never
      ? never
      : () => Promise<TContract['get']> = (() => {
    return executeRequest(this.config, this.state, 'GET')
  }) as TContract['get'] extends undefined
    ? never
    : TContract['get'] extends never
      ? never
      : () => Promise<TContract['get']>

  /**
   * Execute POST request to create resource
   * Available only if 'create' exists in contract
   */
  post: TContract['create'] extends undefined
    ? never
    : TContract['create'] extends never
      ? never
      : (payload: TContract['create']) => Promise<TContract['get'] extends Array<infer U> ? U : TContract['get']> =
    ((payload: TContract['create']) => {
      return executeRequest(this.config, this.state, 'POST', payload)
    }) as TContract['create'] extends undefined
      ? never
      : TContract['create'] extends never
        ? never
        : (payload: TContract['create']) => Promise<TContract['get'] extends Array<infer U> ? U : TContract['get']>

  /**
   * Execute custom action
   */
  action<K extends ExtractActionNames<TContract>>(
    name: K
  ): ResolveActionBuilder<ExtractAction<TContract, K>> {
    const newState = cloneState(this.state)
    newState.action = name

    const actionContract = {} as ExtractAction<TContract, K>
    const method = actionContract.method ?? 'post'

    return new ActionBuilderWithPayload(this.config, newState, method) as ResolveActionBuilder<
      ExtractAction<TContract, K>
    >
  }
}

/**
 * Create a new QueryGateBuilder instance
 */
export function createBuilder<TContract extends ResourceContract>(
  config: QueryGateConfig,
  resource: string
): QueryGateBuilder<TContract> {
  return new QueryGateBuilder<TContract>(config, createInitialState(resource))
}
