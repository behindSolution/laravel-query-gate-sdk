"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ActionBuilderNoPayload: () => ActionBuilderNoPayload,
  ActionBuilderWithPayload: () => ActionBuilderWithPayload,
  QueryGateBuilder: () => QueryGateBuilder,
  QueryGateBuilderWithId: () => QueryGateBuilderWithId,
  QueryGateCsrfMismatchError: () => QueryGateCsrfMismatchError,
  QueryGateError: () => QueryGateError,
  QueryGateForbiddenError: () => QueryGateForbiddenError,
  QueryGateHttpError: () => QueryGateHttpError,
  QueryGateNetworkError: () => QueryGateNetworkError,
  QueryGateNotFoundError: () => QueryGateNotFoundError,
  QueryGateRateLimitError: () => QueryGateRateLimitError,
  QueryGateServerError: () => QueryGateServerError,
  QueryGateServiceUnavailableError: () => QueryGateServiceUnavailableError,
  QueryGateUnauthorizedError: () => QueryGateUnauthorizedError,
  QueryGateValidationError: () => QueryGateValidationError,
  configureQueryGate: () => configureQueryGate,
  createQueryGate: () => createQueryGate,
  getQueryGateConfig: () => getQueryGateConfig,
  isCsrfMismatchError: () => isCsrfMismatchError,
  isForbiddenError: () => isForbiddenError,
  isHttpError: () => isHttpError,
  isNetworkError: () => isNetworkError,
  isNotFoundError: () => isNotFoundError,
  isQueryGateError: () => isQueryGateError,
  isRateLimitError: () => isRateLimitError,
  isServerError: () => isServerError,
  isServiceUnavailableError: () => isServiceUnavailableError,
  isUnauthorizedError: () => isUnauthorizedError,
  isValidationError: () => isValidationError,
  queryGate: () => queryGate,
  resetQueryGateConfig: () => resetQueryGateConfig
});
module.exports = __toCommonJS(index_exports);

// src/errors.ts
var QueryGateError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "QueryGateError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
};
var QueryGateHttpError = class extends QueryGateError {
  constructor(status, statusText, body) {
    super(`HTTP ${status}: ${statusText}`);
    this.name = "QueryGateHttpError";
    this.status = status;
    this.statusText = statusText;
    this.body = body;
  }
};
var QueryGateValidationError = class extends QueryGateError {
  constructor(body) {
    super(`Validation failed: ${body.message}`);
    this.status = 422;
    this.name = "QueryGateValidationError";
    this.originalMessage = body.message;
    this.errors = body.errors;
  }
  /**
   * Get all error messages for a specific field
   */
  getFieldErrors(field) {
    return this.errors[field] ?? [];
  }
  /**
   * Get the first error message for a specific field
   */
  getFirstFieldError(field) {
    return this.errors[field]?.[0];
  }
  /**
   * Check if a specific field has errors
   */
  hasFieldError(field) {
    return field in this.errors && this.errors[field].length > 0;
  }
  /**
   * Get all fields that have errors
   */
  getErrorFields() {
    return Object.keys(this.errors);
  }
};
var QueryGateUnauthorizedError = class extends QueryGateError {
  constructor(body) {
    super("Unauthorized: Authentication required");
    this.status = 401;
    this.name = "QueryGateUnauthorizedError";
    this.body = body;
  }
};
var QueryGateForbiddenError = class extends QueryGateError {
  constructor(body) {
    super("Forbidden: Insufficient permissions");
    this.status = 403;
    this.name = "QueryGateForbiddenError";
    this.body = body;
  }
};
var QueryGateNotFoundError = class extends QueryGateError {
  constructor(body) {
    super("Not found: Resource does not exist");
    this.status = 404;
    this.name = "QueryGateNotFoundError";
    this.body = body;
  }
};
var QueryGateCsrfMismatchError = class extends QueryGateError {
  constructor(body) {
    super("CSRF token mismatch: Token is invalid or expired");
    this.status = 419;
    this.name = "QueryGateCsrfMismatchError";
    this.body = body;
  }
};
var QueryGateRateLimitError = class extends QueryGateError {
  constructor(body, retryAfter = null) {
    const retryMessage = retryAfter ? ` Retry after ${retryAfter} seconds.` : "";
    super(`Rate limit exceeded: Too many requests.${retryMessage}`);
    this.status = 429;
    this.name = "QueryGateRateLimitError";
    this.body = body;
    this.retryAfter = retryAfter;
  }
  /**
   * Check if retry-after information is available
   */
  hasRetryAfter() {
    return this.retryAfter !== null;
  }
  /**
   * Get the Date when retry is allowed
   */
  getRetryDate() {
    if (this.retryAfter === null) return null;
    return new Date(Date.now() + this.retryAfter * 1e3);
  }
};
var QueryGateServerError = class extends QueryGateError {
  constructor(body) {
    super("Server error: An internal error occurred");
    this.status = 500;
    this.name = "QueryGateServerError";
    this.body = body;
  }
};
var QueryGateServiceUnavailableError = class extends QueryGateError {
  constructor(body, retryAfter = null) {
    super("Service unavailable: Server is temporarily unavailable");
    this.status = 503;
    this.name = "QueryGateServiceUnavailableError";
    this.body = body;
    this.retryAfter = retryAfter;
  }
  /**
   * Check if retry-after information is available
   */
  hasRetryAfter() {
    return this.retryAfter !== null;
  }
  /**
   * Get the Date when service might be available
   */
  getRetryDate() {
    if (this.retryAfter === null) return null;
    return new Date(Date.now() + this.retryAfter * 1e3);
  }
};
var QueryGateNetworkError = class extends QueryGateError {
  constructor(originalError) {
    super(`Network error: ${originalError.message}`);
    this.name = "QueryGateNetworkError";
    this.originalError = originalError;
  }
};
function isQueryGateError(error) {
  return error instanceof QueryGateError;
}
function isHttpError(error) {
  return error instanceof QueryGateHttpError;
}
function isValidationError(error) {
  return error instanceof QueryGateValidationError;
}
function isUnauthorizedError(error) {
  return error instanceof QueryGateUnauthorizedError;
}
function isForbiddenError(error) {
  return error instanceof QueryGateForbiddenError;
}
function isNotFoundError(error) {
  return error instanceof QueryGateNotFoundError;
}
function isNetworkError(error) {
  return error instanceof QueryGateNetworkError;
}
function isCsrfMismatchError(error) {
  return error instanceof QueryGateCsrfMismatchError;
}
function isRateLimitError(error) {
  return error instanceof QueryGateRateLimitError;
}
function isServerError(error) {
  return error instanceof QueryGateServerError;
}
function isServiceUnavailableError(error) {
  return error instanceof QueryGateServiceUnavailableError;
}

// src/client.ts
function buildUrl(config, state) {
  const baseUrl = config.baseUrl.replace(/\/$/, "");
  let path = `/${state.resource}`;
  if (state.id !== void 0) {
    path += `/${state.id}`;
  }
  if (state.action) {
    path += `/${state.action}`;
  }
  const params = new URLSearchParams();
  const isCursorNavigation = state.pagination?.type === "cursor" && state.pagination.cursor !== void 0 && state.pagination.cursor !== null;
  if (isCursorNavigation) {
    params.append("cursor", state.pagination.cursor);
    const queryString2 = params.toString();
    return `${baseUrl}${path}?${queryString2}`;
  }
  for (const filter of state.filters) {
    params.append(`filter[${filter.field}][${filter.operator}]`, String(filter.value));
  }
  if (state.sorts.length > 0) {
    const sortValue = state.sorts.map((s) => `${s.field}:${s.direction}`).join(",");
    params.append("sort", sortValue);
  }
  if (state.pagination) {
    if (state.pagination.type === "paginate") {
      if (state.pagination.page !== void 0) {
        params.append("page", String(state.pagination.page));
      }
    }
  }
  const queryString = params.toString();
  return queryString ? `${baseUrl}${path}?${queryString}` : `${baseUrl}${path}`;
}
function buildHeaders(config, state) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...config.defaultHeaders,
    ...state.headers
  };
  if (state.version) {
    headers["X-Query-Version"] = state.version;
  }
  return headers;
}
async function parseResponseBody(response) {
  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  return await response.text();
}
function isValidationErrorBody(body) {
  return typeof body === "object" && body !== null && "message" in body && "errors" in body && typeof body.errors === "object";
}
function parseRetryAfter(response) {
  const retryAfter = response.headers.get("Retry-After");
  if (!retryAfter) return null;
  const seconds = parseInt(retryAfter, 10);
  if (!isNaN(seconds)) {
    return seconds;
  }
  const date = Date.parse(retryAfter);
  if (!isNaN(date)) {
    const secondsUntil = Math.ceil((date - Date.now()) / 1e3);
    return secondsUntil > 0 ? secondsUntil : null;
  }
  return null;
}
async function handleErrorResponse(response) {
  const body = await parseResponseBody(response);
  switch (response.status) {
    case 401:
      throw new QueryGateUnauthorizedError(body);
    case 403:
      throw new QueryGateForbiddenError(body);
    case 404:
      throw new QueryGateNotFoundError(body);
    case 419:
      throw new QueryGateCsrfMismatchError(body);
    case 422:
      if (isValidationErrorBody(body)) {
        throw new QueryGateValidationError(body);
      }
      throw new QueryGateHttpError(response.status, response.statusText, body);
    case 429:
      throw new QueryGateRateLimitError(body, parseRetryAfter(response));
    case 500:
      throw new QueryGateServerError(body);
    case 503:
      throw new QueryGateServiceUnavailableError(body, parseRetryAfter(response));
    default:
      throw new QueryGateHttpError(response.status, response.statusText, body);
  }
}
async function executeRequest(config, state, method, body) {
  const url = buildUrl(config, state);
  const headers = buildHeaders(config, state);
  const fetchOptions = {
    ...config.defaultFetchOptions,
    ...state.fetchOptions,
    method,
    headers
  };
  if (body !== void 0 && method !== "GET") {
    fetchOptions.body = JSON.stringify(body);
  }
  try {
    const response = await fetch(url, fetchOptions);
    if (!response.ok) {
      await handleErrorResponse(response);
    }
    const responseBody = await parseResponseBody(response);
    return responseBody;
  } catch (error) {
    if (error instanceof QueryGateHttpError || error instanceof QueryGateValidationError || error instanceof QueryGateUnauthorizedError || error instanceof QueryGateForbiddenError || error instanceof QueryGateNotFoundError || error instanceof QueryGateCsrfMismatchError || error instanceof QueryGateRateLimitError || error instanceof QueryGateServerError || error instanceof QueryGateServiceUnavailableError) {
      throw error;
    }
    if (error instanceof Error) {
      throw new QueryGateNetworkError(error);
    }
    throw new QueryGateNetworkError(new Error("Unknown error occurred"));
  }
}

// src/builder.ts
function createInitialState(resource) {
  return {
    resource,
    filters: [],
    sorts: [],
    pagination: null,
    headers: {},
    fetchOptions: {}
  };
}
function cloneState(state) {
  return {
    ...state,
    filters: [...state.filters],
    sorts: [...state.sorts],
    pagination: state.pagination ? { ...state.pagination } : null,
    headers: { ...state.headers },
    fetchOptions: { ...state.fetchOptions }
  };
}
var ActionBuilderNoPayload = class {
  constructor(config, state, method) {
    this.config = config;
    this.state = state;
    this.method = method;
  }
  /**
   * Execute GET action
   */
  async get() {
    if (this.method !== "get") {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not GET`);
    }
    return executeRequest(this.config, this.state, "GET");
  }
  /**
   * Execute POST action without payload
   */
  async post() {
    if (this.method !== "post") {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not POST`);
    }
    return executeRequest(this.config, this.state, "POST");
  }
  /**
   * Execute PATCH action without payload
   */
  async patch() {
    if (this.method !== "patch") {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not PATCH`);
    }
    return executeRequest(this.config, this.state, "PATCH");
  }
  /**
   * Execute DELETE action
   */
  async delete() {
    if (this.method !== "delete") {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not DELETE`);
    }
    return executeRequest(this.config, this.state, "DELETE");
  }
};
var ActionBuilderWithPayload = class {
  constructor(config, state, method) {
    this.config = config;
    this.state = state;
    this.method = method;
  }
  /**
   * Execute POST action with payload
   */
  async post(payload) {
    if (this.method !== "post") {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not POST`);
    }
    return executeRequest(this.config, this.state, "POST", payload);
  }
  /**
   * Execute PATCH action with payload
   */
  async patch(payload) {
    if (this.method !== "patch") {
      throw new Error(`Action requires ${this.method.toUpperCase()} method, not PATCH`);
    }
    return executeRequest(this.config, this.state, "PATCH", payload);
  }
};
var QueryGateBuilderWithId = class _QueryGateBuilderWithId {
  constructor(config, state) {
    this.config = config;
    this.state = state;
    /**
     * Get single resource by ID
     * Available only if 'get' exists in contract
     */
    this.get = (() => {
      return executeRequest(this.config, this.state, "GET");
    });
    /**
     * Update resource by ID (PATCH)
     * Available only if 'update' exists in contract
     */
    this.patch = ((payload) => {
      return executeRequest(this.config, this.state, "PATCH", payload);
    });
  }
  /**
   * Add a filter to the query
   */
  filter(field, operator, value) {
    const newState = cloneState(this.state);
    newState.filters.push({ field, operator, value });
    return new _QueryGateBuilderWithId(this.config, newState);
  }
  /**
   * Add sorting to the query
   */
  sort(field, direction = "asc") {
    const newState = cloneState(this.state);
    newState.sorts.push({ field, direction });
    return new _QueryGateBuilderWithId(this.config, newState);
  }
  /**
   * Set API version header
   */
  version(version) {
    const newState = cloneState(this.state);
    newState.version = version;
    return new _QueryGateBuilderWithId(this.config, newState);
  }
  /**
   * Add a single header
   */
  header(key, value) {
    const newState = cloneState(this.state);
    newState.headers[key] = value;
    return new _QueryGateBuilderWithId(this.config, newState);
  }
  /**
   * Add multiple headers
   */
  headers(headers) {
    const newState = cloneState(this.state);
    newState.headers = { ...newState.headers, ...headers };
    return new _QueryGateBuilderWithId(this.config, newState);
  }
  /**
   * Set fetch options
   */
  options(fetchOptions) {
    const newState = cloneState(this.state);
    newState.fetchOptions = { ...newState.fetchOptions, ...fetchOptions };
    return new _QueryGateBuilderWithId(this.config, newState);
  }
  /**
   * Delete resource by ID
   */
  async delete() {
    await executeRequest(this.config, this.state, "DELETE");
  }
  /**
   * Execute custom action on this resource
   */
  action(name) {
    const newState = cloneState(this.state);
    newState.action = name;
    const actionContract = {};
    const method = actionContract.method ?? "post";
    return new ActionBuilderWithPayload(this.config, newState, method);
  }
};
var QueryGateBuilder = class _QueryGateBuilder {
  constructor(config, state) {
    this.config = config;
    this.state = state;
    /**
     * Execute GET request to fetch resources
     * Available only if 'get' exists in contract
     */
    this.get = (() => {
      return executeRequest(this.config, this.state, "GET");
    });
    /**
     * Execute POST request to create resource
     * Available only if 'create' exists in contract
     */
    this.post = ((payload) => {
      return executeRequest(this.config, this.state, "POST", payload);
    });
  }
  /**
   * Set resource ID for single resource operations
   */
  id(id) {
    const newState = cloneState(this.state);
    newState.id = id;
    return new QueryGateBuilderWithId(this.config, newState);
  }
  /**
   * Add a filter to the query
   */
  filter(field, operator, value) {
    const newState = cloneState(this.state);
    newState.filters.push({ field, operator, value });
    return new _QueryGateBuilder(this.config, newState);
  }
  /**
   * Add sorting to the query
   */
  sort(field, direction = "asc") {
    const newState = cloneState(this.state);
    newState.sorts.push({ field, direction });
    return new _QueryGateBuilder(this.config, newState);
  }
  /**
   * Set standard pagination (Laravel paginate())
   * @param page - Page number (optional)
   */
  paginate(page) {
    const newState = cloneState(this.state);
    const paginationState = {
      type: "paginate"
    };
    if (page !== void 0) {
      paginationState.page = page;
    }
    newState.pagination = paginationState;
    return new _QueryGateBuilder(this.config, newState);
  }
  /**
   * Set cursor pagination (Laravel cursorPaginate())
   * @param cursor - Cursor string (optional, null for first page)
   */
  cursor(cursor) {
    const newState = cloneState(this.state);
    const paginationState = {
      type: "cursor"
    };
    if (cursor !== void 0) {
      paginationState.cursor = cursor;
    }
    newState.pagination = paginationState;
    return new _QueryGateBuilder(this.config, newState);
  }
  /**
   * Set API version header
   */
  version(version) {
    const newState = cloneState(this.state);
    newState.version = version;
    return new _QueryGateBuilder(this.config, newState);
  }
  /**
   * Add a single header
   */
  header(key, value) {
    const newState = cloneState(this.state);
    newState.headers[key] = value;
    return new _QueryGateBuilder(this.config, newState);
  }
  /**
   * Add multiple headers
   */
  headers(headers) {
    const newState = cloneState(this.state);
    newState.headers = { ...newState.headers, ...headers };
    return new _QueryGateBuilder(this.config, newState);
  }
  /**
   * Set fetch options
   */
  options(fetchOptions) {
    const newState = cloneState(this.state);
    newState.fetchOptions = { ...newState.fetchOptions, ...fetchOptions };
    return new _QueryGateBuilder(this.config, newState);
  }
  /**
   * Execute custom action
   */
  action(name) {
    const newState = cloneState(this.state);
    newState.action = name;
    const actionContract = {};
    const method = actionContract.method ?? "post";
    return new ActionBuilderWithPayload(this.config, newState, method);
  }
};
function createBuilder(config, resource) {
  return new QueryGateBuilder(config, createInitialState(resource));
}

// src/query-gate.ts
var globalConfig = null;
function configureQueryGate(config) {
  globalConfig = config;
}
function getQueryGateConfig() {
  return globalConfig;
}
function resetQueryGateConfig() {
  globalConfig = null;
}
function queryGate(resource) {
  if (!globalConfig) {
    throw new Error(
      'Query Gate SDK not configured. Call configureQueryGate({ baseUrl: "..." }) before using queryGate().'
    );
  }
  return createBuilder(globalConfig, resource);
}
function createQueryGate(config) {
  return (resource) => {
    return createBuilder(config, resource);
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ActionBuilderNoPayload,
  ActionBuilderWithPayload,
  QueryGateBuilder,
  QueryGateBuilderWithId,
  QueryGateCsrfMismatchError,
  QueryGateError,
  QueryGateForbiddenError,
  QueryGateHttpError,
  QueryGateNetworkError,
  QueryGateNotFoundError,
  QueryGateRateLimitError,
  QueryGateServerError,
  QueryGateServiceUnavailableError,
  QueryGateUnauthorizedError,
  QueryGateValidationError,
  configureQueryGate,
  createQueryGate,
  getQueryGateConfig,
  isCsrfMismatchError,
  isForbiddenError,
  isHttpError,
  isNetworkError,
  isNotFoundError,
  isQueryGateError,
  isRateLimitError,
  isServerError,
  isServiceUnavailableError,
  isUnauthorizedError,
  isValidationError,
  queryGate,
  resetQueryGateConfig
});
