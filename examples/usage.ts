/**
 * Laravel Query Gate SDK - Usage Examples
 *
 * This file demonstrates how to use the SDK with strongly-typed contracts.
 */

import {
  queryGate,
  configureQueryGate,
  createQueryGate,
  type ResourceContract,
  // Error type guards
  isValidationError,
  isUnauthorizedError,
  isForbiddenError,
  isNotFoundError,
  isCsrfMismatchError,
  isRateLimitError,
  isServerError,
  isServiceUnavailableError,
  isNetworkError,
} from '../src'

// ============================================================================
// 1. Define your domain types
// ============================================================================

interface Post {
  id: number
  title: string
  content: string
  status: 'draft' | 'published'
  author_id: number
  created_at: string
  updated_at: string
}

interface CreatePostPayload {
  title: string
  content: string
  author_id: number
}

interface UpdatePostPayload {
  title?: string
  content?: string
  status?: 'draft' | 'published'
}

// ============================================================================
// 2. Define the resource contract
// ============================================================================

interface PostContract extends ResourceContract {
  get: Post[]
  create: CreatePostPayload
  update: UpdatePostPayload

  actions: {
    // Action without payload
    publish: {
      method: 'post'
      payload?: never
      response: Post
    }

    // Action with payload
    bulkPublish: {
      method: 'post'
      payload: { ids: number[] }
      response: { updated: number }
    }

    // Action with payload returning collection
    search: {
      method: 'post'
      payload: { query: string }
      response: Post[]
    }

    // GET action
    stats: {
      method: 'get'
      payload?: never
      response: { total: number; published: number; draft: number }
    }
  }
}

// ============================================================================
// 3. Configure the SDK
// ============================================================================

// Option A: Global configuration
configureQueryGate({
  baseUrl: 'https://api.example.com',
  defaultHeaders: {
    Authorization: 'Bearer your-token-here',
  },
})

// Option B: Isolated instance (useful for multi-tenant or testing)
const api = createQueryGate({
  baseUrl: 'https://api.example.com',
})

// ============================================================================
// 4. Read Operations (GET)
// ============================================================================

async function readExamples() {
  // Fetch all posts with filters
  const posts = await queryGate<PostContract>('posts')
    .filter('status', 'eq', 'published')
    .filter('author_id', 'eq', 1)
    .sort('created_at', 'desc')
    .page(1)
    .perPage(10)
    .get()
  // posts is typed as Post[]

  // Fetch single post by ID
  const post = await queryGate<PostContract>('posts').id(1).get()
  // post is typed as Post

  // With versioning
  const versionedPosts = await queryGate<PostContract>('posts').version('2.0').get()

  // With custom headers
  const postsWithHeaders = await queryGate<PostContract>('posts')
    .header('X-Custom-Header', 'value')
    .headers({ 'X-Another': 'value' })
    .get()

  return { posts, post, versionedPosts, postsWithHeaders }
}

// ============================================================================
// 5. Write Operations (POST, PATCH, DELETE)
// ============================================================================

async function writeExamples() {
  // Create a new post
  const newPost = await queryGate<PostContract>('posts').post({
    title: 'My New Post',
    content: 'Hello, world!',
    author_id: 1,
  })
  // newPost is typed as Post

  // Update a post
  const updatedPost = await queryGate<PostContract>('posts').id(1).patch({
    title: 'Updated Title',
    status: 'published',
  })
  // updatedPost is typed as Post

  // Delete a post
  await queryGate<PostContract>('posts').id(1).delete()

  return { newPost, updatedPost }
}

// ============================================================================
// 6. Custom Actions
// ============================================================================

async function actionExamples() {
  // Action without payload (on specific resource)
  const publishedPost = await queryGate<PostContract>('posts').id(1).action('publish').post()
  // publishedPost is typed as Post

  // Action with payload (collection-level)
  const bulkResult = await queryGate<PostContract>('posts').action('bulkPublish').post({
    ids: [1, 2, 3, 4, 5],
  })
  // bulkResult is typed as { updated: number }

  // Search action
  const searchResults = await queryGate<PostContract>('posts').action('search').post({
    query: 'laravel',
  })
  // searchResults is typed as Post[]

  // GET action
  const stats = await queryGate<PostContract>('posts').action('stats').get()
  // stats is typed as { total: number; published: number; draft: number }

  return { publishedPost, bulkResult, searchResults, stats }
}

// ============================================================================
// 7. Error Handling
// ============================================================================

async function errorHandlingExample() {
  try {
    await queryGate<PostContract>('posts').post({
      title: '', // Invalid - might trigger validation error
      content: 'Content',
      author_id: 1,
    })
  } catch (error) {
    // -------------------------------------------------------------------------
    // 401 - Unauthorized (Laravel Auth middleware)
    // -------------------------------------------------------------------------
    if (isUnauthorizedError(error)) {
      console.error('Please log in')
      // Redirect to login page
      return
    }

    // -------------------------------------------------------------------------
    // 403 - Forbidden (Laravel Policy/Gate)
    // -------------------------------------------------------------------------
    if (isForbiddenError(error)) {
      console.error('You do not have permission to perform this action')
      return
    }

    // -------------------------------------------------------------------------
    // 404 - Not Found (Laravel Model not found)
    // -------------------------------------------------------------------------
    if (isNotFoundError(error)) {
      console.error('Resource not found')
      return
    }

    // -------------------------------------------------------------------------
    // 419 - CSRF Token Mismatch (Laravel CSRF protection)
    // -------------------------------------------------------------------------
    if (isCsrfMismatchError(error)) {
      console.error('Session expired. Please refresh the page.')
      // Typically refresh CSRF token or reload page
      return
    }

    // -------------------------------------------------------------------------
    // 422 - Validation Error (Laravel Form Request)
    // -------------------------------------------------------------------------
    if (isValidationError(error)) {
      console.error('Validation failed:', error.originalMessage)
      console.error('Field errors:', error.errors)

      // Check specific field
      if (error.hasFieldError('title')) {
        console.error('Title error:', error.getFirstFieldError('title'))
      }

      // Get all error fields
      console.error('Fields with errors:', error.getErrorFields())
      return
    }

    // -------------------------------------------------------------------------
    // 429 - Rate Limit (Laravel Throttle middleware)
    // -------------------------------------------------------------------------
    if (isRateLimitError(error)) {
      console.error('Too many requests')

      if (error.hasRetryAfter()) {
        console.error(`Retry after ${error.retryAfter} seconds`)
        const retryDate = error.getRetryDate()
        if (retryDate) {
          console.error(`You can retry at: ${retryDate.toLocaleTimeString()}`)
        }
      }
      return
    }

    // -------------------------------------------------------------------------
    // 500 - Server Error (Laravel internal error)
    // -------------------------------------------------------------------------
    if (isServerError(error)) {
      console.error('An unexpected error occurred. Please try again later.')
      // Log to error tracking service
      return
    }

    // -------------------------------------------------------------------------
    // 503 - Service Unavailable (Laravel maintenance mode)
    // -------------------------------------------------------------------------
    if (isServiceUnavailableError(error)) {
      console.error('Service is temporarily unavailable')

      if (error.hasRetryAfter()) {
        console.error(`Expected to be back in ${error.retryAfter} seconds`)
      }
      return
    }

    // -------------------------------------------------------------------------
    // Network Error (connection failed, timeout, etc.)
    // -------------------------------------------------------------------------
    if (isNetworkError(error)) {
      console.error('Network error:', error.originalError.message)
      console.error('Please check your internet connection')
      return
    }

    // Unknown error - rethrow
    throw error
  }
}

// ============================================================================
// 8. Using isolated instance
// ============================================================================

async function isolatedInstanceExample() {
  const tenantApi = createQueryGate({
    baseUrl: 'https://tenant1.api.example.com',
    defaultHeaders: {
      'X-Tenant-ID': 'tenant-1',
    },
  })

  const posts = await tenantApi<PostContract>('posts').get()
  return posts
}

// ============================================================================
// 9. Read-only contract example
// ============================================================================

interface ReadOnlyPostContract extends ResourceContract {
  get: Post[]
  // No create or update - SDK methods will be hidden
}

async function readOnlyExample() {
  const posts = await queryGate<ReadOnlyPostContract>('posts').get()
  // posts is typed as Post[]

  // TypeScript error: Property 'post' does not exist
  // await queryGate<ReadOnlyPostContract>('posts').post({ ... })
}

// ============================================================================
// 10. Fetch options example
// ============================================================================

async function fetchOptionsExample() {
  const controller = new AbortController()

  const posts = await queryGate<PostContract>('posts')
    .options({
      signal: controller.signal,
      credentials: 'include',
      mode: 'cors',
    })
    .get()

  return posts
}

// Export for demonstration
export {
  readExamples,
  writeExamples,
  actionExamples,
  errorHandlingExample,
  isolatedInstanceExample,
  readOnlyExample,
  fetchOptionsExample,
}
