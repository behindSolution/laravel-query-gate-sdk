/**
 * Base action contract shape
 * Defines the HTTP method, optional payload, and response type
 */
interface ActionContract {
    method: 'get' | 'post' | 'patch' | 'delete';
    payload?: unknown;
    response: unknown;
}
/**
 * Base resource contract shape
 * Each resource is defined by a single interface describing read, write, and custom actions
 */
interface ResourceContract {
    get?: unknown;
    create?: unknown;
    update?: unknown;
    actions?: Record<string, ActionContract>;
}
/**
 * Filter operators supported by Laravel Query Gate
 */
type FilterOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'not_in' | 'like' | 'between';
/**
 * Sort direction
 */
type SortDirection = 'asc' | 'desc';
/**
 * Filter definition for query building
 */
interface FilterDefinition {
    field: string;
    operator: FilterOperator;
    value: unknown;
}
/**
 * Sort definition for query building
 */
interface SortDefinition {
    field: string;
    direction: SortDirection;
}
/**
 * Request configuration
 */
interface RequestConfig {
    baseUrl: string;
    headers: Record<string, string>;
    fetchOptions: RequestInit;
}
/**
 * Pagination type
 */
type PaginationType = 'paginate' | 'cursor';
/**
 * Paginate pagination state (Laravel paginate())
 */
interface PaginatePaginationState {
    type: 'paginate';
    page?: number;
}
/**
 * Cursor pagination state (Laravel cursorPaginate())
 */
interface CursorPaginationState {
    type: 'cursor';
    cursor?: string | null;
}
/**
 * Union of pagination states
 */
type PaginationState = PaginatePaginationState | CursorPaginationState | null;
/**
 * Laravel paginate response shape
 */
interface PaginateResponse<T> {
    current_page: number;
    data: T[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}
/**
 * Laravel cursor paginate response shape
 */
interface CursorPaginateResponse<T> {
    data: T[];
    path: string;
    per_page: number;
    next_cursor: string | null;
    next_page_url: string | null;
    prev_cursor: string | null;
    prev_page_url: string | null;
}
/**
 * Internal request state
 */
interface RequestState {
    resource: string;
    id?: string | number;
    filters: FilterDefinition[];
    sorts: SortDefinition[];
    pagination: PaginationState;
    version?: string;
    action?: string;
    headers: Record<string, string>;
    fetchOptions: Partial<RequestInit>;
}
/**
 * SDK Configuration options
 */
interface QueryGateConfig {
    baseUrl: string;
    defaultHeaders?: Record<string, string>;
    defaultFetchOptions?: Partial<RequestInit>;
}

/**
 * Helper type to extract action names from contract
 */
type ExtractActionNames<T extends ResourceContract> = T['actions'] extends Record<string, ActionContract> ? keyof T['actions'] & string : never;
/**
 * Helper type to extract action contract by name
 */
type ExtractAction<T extends ResourceContract, K extends string> = T['actions'] extends Record<string, ActionContract> ? K extends keyof T['actions'] ? T['actions'][K] : never : never;
/**
 * Action builder for actions without payload
 */
declare class ActionBuilderNoPayload<TResponse> {
    private readonly config;
    private readonly state;
    private readonly method;
    constructor(config: QueryGateConfig, state: RequestState, method: 'get' | 'post' | 'patch' | 'delete');
    /**
     * Execute GET action
     */
    get(): Promise<TResponse>;
    /**
     * Execute POST action without payload
     */
    post(): Promise<TResponse>;
    /**
     * Execute PATCH action without payload
     */
    patch(): Promise<TResponse>;
    /**
     * Execute DELETE action
     */
    delete(): Promise<TResponse>;
}
/**
 * Action builder for actions with required payload
 */
declare class ActionBuilderWithPayload<TPayload, TResponse> {
    private readonly config;
    private readonly state;
    private readonly method;
    constructor(config: QueryGateConfig, state: RequestState, method: 'get' | 'post' | 'patch' | 'delete');
    /**
     * Execute POST action with payload
     */
    post(payload: TPayload): Promise<TResponse>;
    /**
     * Execute PATCH action with payload
     */
    patch(payload: TPayload): Promise<TResponse>;
}
/**
 * Resolve action builder type based on payload presence
 */
type ResolveActionBuilder<A extends ActionContract> = A['payload'] extends never ? ActionBuilderNoPayload<A['response']> : A['payload'] extends undefined ? ActionBuilderNoPayload<A['response']> : ActionBuilderWithPayload<A['payload'], A['response']>;
/**
 * Builder with ID set - enables update, delete, and id-scoped actions
 */
declare class QueryGateBuilderWithId<TContract extends ResourceContract> {
    private readonly config;
    private readonly state;
    constructor(config: QueryGateConfig, state: RequestState);
    /**
     * Add a filter to the query
     */
    filter(field: string, operator: FilterOperator, value: unknown): QueryGateBuilderWithId<TContract>;
    /**
     * Add sorting to the query
     */
    sort(field: string, direction?: SortDirection): QueryGateBuilderWithId<TContract>;
    /**
     * Set API version header
     */
    version(version: string): QueryGateBuilderWithId<TContract>;
    /**
     * Add a single header
     */
    header(key: string, value: string): QueryGateBuilderWithId<TContract>;
    /**
     * Add multiple headers
     */
    headers(headers: Record<string, string>): QueryGateBuilderWithId<TContract>;
    /**
     * Set fetch options
     */
    options(fetchOptions: Partial<RequestInit>): QueryGateBuilderWithId<TContract>;
    /**
     * Get single resource by ID
     * Available only if 'get' exists in contract
     */
    get: TContract['get'] extends undefined ? never : TContract['get'] extends never ? never : () => Promise<TContract['get'] extends Array<infer U> ? U : TContract['get']>;
    /**
     * Update resource by ID (PATCH)
     * Available only if 'update' exists in contract
     */
    patch: TContract['update'] extends undefined ? never : TContract['update'] extends never ? never : (payload: TContract['update']) => Promise<TContract['get'] extends Array<infer U> ? U : TContract['get']>;
    /**
     * Delete resource by ID
     */
    delete(): Promise<void>;
    /**
     * Execute custom action on this resource
     */
    action<K extends ExtractActionNames<TContract>>(name: K): ResolveActionBuilder<ExtractAction<TContract, K>>;
}
/**
 * Main Query Gate builder
 * Provides a fluent API for building and executing queries
 */
declare class QueryGateBuilder<TContract extends ResourceContract> {
    private readonly config;
    private readonly state;
    constructor(config: QueryGateConfig, state: RequestState);
    /**
     * Set resource ID for single resource operations
     */
    id(id: string | number): QueryGateBuilderWithId<TContract>;
    /**
     * Add a filter to the query
     */
    filter(field: string, operator: FilterOperator, value: unknown): QueryGateBuilder<TContract>;
    /**
     * Add sorting to the query
     */
    sort(field: string, direction?: SortDirection): QueryGateBuilder<TContract>;
    /**
     * Set standard pagination (Laravel paginate())
     * @param page - Page number (optional)
     */
    paginate(page?: number): QueryGateBuilder<TContract>;
    /**
     * Set cursor pagination (Laravel cursorPaginate())
     * @param cursor - Cursor string (optional, null for first page)
     */
    cursor(cursor?: string | null): QueryGateBuilder<TContract>;
    /**
     * Set API version header
     */
    version(version: string): QueryGateBuilder<TContract>;
    /**
     * Add a single header
     */
    header(key: string, value: string): QueryGateBuilder<TContract>;
    /**
     * Add multiple headers
     */
    headers(headers: Record<string, string>): QueryGateBuilder<TContract>;
    /**
     * Set fetch options
     */
    options(fetchOptions: Partial<RequestInit>): QueryGateBuilder<TContract>;
    /**
     * Execute GET request to fetch resources
     * Available only if 'get' exists in contract
     */
    get: TContract['get'] extends undefined ? never : TContract['get'] extends never ? never : () => Promise<TContract['get']>;
    /**
     * Execute POST request to create resource
     * Available only if 'create' exists in contract
     */
    post: TContract['create'] extends undefined ? never : TContract['create'] extends never ? never : (payload: TContract['create']) => Promise<TContract['get'] extends Array<infer U> ? U : TContract['get']>;
    /**
     * Execute custom action
     */
    action<K extends ExtractActionNames<TContract>>(name: K): ResolveActionBuilder<ExtractAction<TContract, K>>;
}

/**
 * Configure the Query Gate SDK globally
 *
 * @example
 * ```ts
 * configureQueryGate({
 *   baseUrl: 'https://api.example.com',
 *   defaultHeaders: {
 *     'Authorization': 'Bearer token'
 *   }
 * })
 * ```
 */
declare function configureQueryGate(config: QueryGateConfig): void;
/**
 * Get the current global configuration
 */
declare function getQueryGateConfig(): QueryGateConfig | null;
/**
 * Reset the global configuration
 */
declare function resetQueryGateConfig(): void;
/**
 * Create a Query Gate builder for a specific resource
 *
 * @example
 * ```ts
 * // Define your contract
 * interface PostContract {
 *   get: Post[]
 *   create: CreatePostPayload
 *   update: UpdatePostPayload
 *   actions: {
 *     publish: {
 *       method: 'post'
 *       payload?: never
 *       response: Post
 *     }
 *   }
 * }
 *
 * // Use the SDK
 * const posts = await queryGate<PostContract>('posts')
 *   .filter('status', 'eq', 'published')
 *   .get()
 *
 * // Create a new post
 * const newPost = await queryGate<PostContract>('posts')
 *   .post({ title: 'Hello', content: 'World' })
 *
 * // Update a post
 * await queryGate<PostContract>('posts')
 *   .id(1)
 *   .patch({ title: 'Updated' })
 *
 * // Execute action
 * await queryGate<PostContract>('posts')
 *   .id(1)
 *   .action('publish')
 *   .post()
 * ```
 */
declare function queryGate<TContract extends ResourceContract>(resource: string): QueryGateBuilder<TContract>;
/**
 * Create an isolated Query Gate instance with its own configuration
 * Useful for multi-tenant applications or testing
 *
 * @example
 * ```ts
 * const api = createQueryGate({
 *   baseUrl: 'https://api.example.com'
 * })
 *
 * const posts = await api<PostContract>('posts').get()
 * ```
 */
declare function createQueryGate(config: QueryGateConfig): <TContract extends ResourceContract>(resource: string) => QueryGateBuilder<TContract>;

/**
 * Base error class for Query Gate SDK
 */
declare class QueryGateError extends Error {
    constructor(message: string);
}
/**
 * HTTP error with status code and response body
 */
declare class QueryGateHttpError extends QueryGateError {
    readonly status: number;
    readonly statusText: string;
    readonly body: unknown;
    constructor(status: number, statusText: string, body: unknown);
}
/**
 * Validation error (422) with field-level errors
 */
interface ValidationErrors {
    message: string;
    errors: Record<string, string[]>;
}
declare class QueryGateValidationError extends QueryGateError {
    readonly status: number;
    readonly errors: Record<string, string[]>;
    readonly originalMessage: string;
    constructor(body: ValidationErrors);
    /**
     * Get all error messages for a specific field
     */
    getFieldErrors(field: string): string[];
    /**
     * Get the first error message for a specific field
     */
    getFirstFieldError(field: string): string | undefined;
    /**
     * Check if a specific field has errors
     */
    hasFieldError(field: string): boolean;
    /**
     * Get all fields that have errors
     */
    getErrorFields(): string[];
}
/**
 * Unauthorized error (401)
 */
declare class QueryGateUnauthorizedError extends QueryGateError {
    readonly status: number;
    readonly body: unknown;
    constructor(body: unknown);
}
/**
 * Forbidden error (403)
 */
declare class QueryGateForbiddenError extends QueryGateError {
    readonly status: number;
    readonly body: unknown;
    constructor(body: unknown);
}
/**
 * Not found error (404)
 */
declare class QueryGateNotFoundError extends QueryGateError {
    readonly status: number;
    readonly body: unknown;
    constructor(body: unknown);
}
/**
 * CSRF token mismatch error (419)
 * Laravel returns this when CSRF token is invalid or expired
 */
declare class QueryGateCsrfMismatchError extends QueryGateError {
    readonly status: number;
    readonly body: unknown;
    constructor(body: unknown);
}
/**
 * Rate limit error (429)
 * Laravel throttle middleware returns this when rate limit is exceeded
 */
declare class QueryGateRateLimitError extends QueryGateError {
    readonly status: number;
    readonly body: unknown;
    readonly retryAfter: number | null;
    constructor(body: unknown, retryAfter?: number | null);
    /**
     * Check if retry-after information is available
     */
    hasRetryAfter(): boolean;
    /**
     * Get the Date when retry is allowed
     */
    getRetryDate(): Date | null;
}
/**
 * Server error (500)
 * Internal server error from Laravel
 */
declare class QueryGateServerError extends QueryGateError {
    readonly status: number;
    readonly body: unknown;
    constructor(body: unknown);
}
/**
 * Service unavailable error (503)
 * Laravel maintenance mode or server overload
 */
declare class QueryGateServiceUnavailableError extends QueryGateError {
    readonly status: number;
    readonly body: unknown;
    readonly retryAfter: number | null;
    constructor(body: unknown, retryAfter?: number | null);
    /**
     * Check if retry-after information is available
     */
    hasRetryAfter(): boolean;
    /**
     * Get the Date when service might be available
     */
    getRetryDate(): Date | null;
}
/**
 * Network error (connection failed, timeout, etc.)
 */
declare class QueryGateNetworkError extends QueryGateError {
    readonly originalError: Error;
    constructor(originalError: Error);
}
/**
 * Type guard to check if error is a QueryGate error
 */
declare function isQueryGateError(error: unknown): error is QueryGateError;
/**
 * Type guard for HTTP errors
 */
declare function isHttpError(error: unknown): error is QueryGateHttpError;
/**
 * Type guard for validation errors
 */
declare function isValidationError(error: unknown): error is QueryGateValidationError;
/**
 * Type guard for unauthorized errors
 */
declare function isUnauthorizedError(error: unknown): error is QueryGateUnauthorizedError;
/**
 * Type guard for forbidden errors
 */
declare function isForbiddenError(error: unknown): error is QueryGateForbiddenError;
/**
 * Type guard for not found errors
 */
declare function isNotFoundError(error: unknown): error is QueryGateNotFoundError;
/**
 * Type guard for network errors
 */
declare function isNetworkError(error: unknown): error is QueryGateNetworkError;
/**
 * Type guard for CSRF mismatch errors
 */
declare function isCsrfMismatchError(error: unknown): error is QueryGateCsrfMismatchError;
/**
 * Type guard for rate limit errors
 */
declare function isRateLimitError(error: unknown): error is QueryGateRateLimitError;
/**
 * Type guard for server errors
 */
declare function isServerError(error: unknown): error is QueryGateServerError;
/**
 * Type guard for service unavailable errors
 */
declare function isServiceUnavailableError(error: unknown): error is QueryGateServiceUnavailableError;

export { ActionBuilderNoPayload, ActionBuilderWithPayload, type ActionContract, type CursorPaginateResponse, type CursorPaginationState, type FilterDefinition, type FilterOperator, type PaginatePaginationState, type PaginateResponse, type PaginationState, type PaginationType, QueryGateBuilder, QueryGateBuilderWithId, type QueryGateConfig, QueryGateCsrfMismatchError, QueryGateError, QueryGateForbiddenError, QueryGateHttpError, QueryGateNetworkError, QueryGateNotFoundError, QueryGateRateLimitError, QueryGateServerError, QueryGateServiceUnavailableError, QueryGateUnauthorizedError, QueryGateValidationError, type RequestConfig, type RequestState, type ResourceContract, type SortDefinition, type SortDirection, type ValidationErrors, configureQueryGate, createQueryGate, getQueryGateConfig, isCsrfMismatchError, isForbiddenError, isHttpError, isNetworkError, isNotFoundError, isQueryGateError, isRateLimitError, isServerError, isServiceUnavailableError, isUnauthorizedError, isValidationError, queryGate, resetQueryGateConfig };
