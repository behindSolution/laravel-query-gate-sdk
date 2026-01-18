import { createBuilder, QueryGateBuilder } from './builder'
import type { ResourceContract, QueryGateConfig } from './types'

/**
 * Global configuration state
 */
let globalConfig: QueryGateConfig | null = null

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
export function configureQueryGate(config: QueryGateConfig): void {
  globalConfig = config
}

/**
 * Get the current global configuration
 */
export function getQueryGateConfig(): QueryGateConfig | null {
  return globalConfig
}

/**
 * Reset the global configuration
 */
export function resetQueryGateConfig(): void {
  globalConfig = null
}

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
export function queryGate<TContract extends ResourceContract>(
  resource: string
): QueryGateBuilder<TContract> {
  if (!globalConfig) {
    throw new Error(
      'Query Gate SDK not configured. Call configureQueryGate({ baseUrl: "..." }) before using queryGate().'
    )
  }
  return createBuilder<TContract>(globalConfig, resource)
}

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
export function createQueryGate(
  config: QueryGateConfig
): <TContract extends ResourceContract>(resource: string) => QueryGateBuilder<TContract> {
  return <TContract extends ResourceContract>(resource: string) => {
    return createBuilder<TContract>(config, resource)
  }
}
