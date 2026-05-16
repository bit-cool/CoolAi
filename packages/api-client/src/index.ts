// ============================================================================
// COOLAI API CLIENT - PRODUCTION-GRADE
// ============================================================================
// Type-safe API client for the CoolAi application.
// ============================================================================

import ky, { HTTPError, type Options } from 'ky';
import { z } from 'zod';

import type {
  UUID,
  User,
  CreateUserDto,
  LoginDto,
  JWTTokens,
  FastingSession,
  StartFastingDto,
  EndFastingDto,
  FastingStats,
  Meal,
  CreateMealDto,
  Post,
  CreatePostDto,
  PostPreview,
  Comment,
  CreateCommentDto,
  ApiSuccessResponse,
  ApiErrorResponse,
  PaginatedResponse,
} from '@coolai/types';
import {
  validateUUID,
  validateWithZod,
  formatZodError,
  nowISO,
  isDefined,
} from '@coolai/types';
import {
  UserSchema,
  JWTTokensSchema,
  FastingSessionSchema,
  FastingStatsSchema,
  MealSchema,
  PostSchema,
  PostPreviewSchema,
  CommentSchema,
  ApiSuccessResponseSchema,
  ApiErrorResponseSchema,
  PaginatedResponseSchema,
} from '@coolai/types';

// ============================================================================
// = 1. API CLIENT CONFIG =======================================================
// ============================================================================

interface ApiClientConfig {
  baseUrl: string;
  accessToken?: string;
  refreshToken?: string;
  onTokenExpired?: () => void;
  onError?: (error: ApiError) => void;
  timeout?: number;
}

// ============================================================================
// = 2. API ERROR CLASS ========================================================
// ============================================================================

export class ApiError extends Error {
  public readonly code: string;
  public readonly details?: unknown[];
  public readonly fieldErrors?: Record<string, string[]>;
  public readonly statusCode?: number;

  constructor(
    message: string,
    code: string,
    options?: {
      details?: unknown[];
      fieldErrors?: Record<string, string[]>;
      statusCode?: number;
    }
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = options?.details;
    this.fieldErrors = options?.fieldErrors;
    this.statusCode = options?.statusCode;
  }

  static fromResponse(errorResponse: ApiErrorResponse, statusCode?: number): ApiError {
    return new ApiError(
      errorResponse.error.message,
      errorResponse.error.code,
      {
        details: errorResponse.error.details,
        fieldErrors: errorResponse.error.fieldErrors,
        statusCode,
      }
    );
  }
}

// ============================================================================
// = 3. API CLIENT CLASS =======================================================
// ============================================================================

export class CoolAiApiClient {
  private readonly client: typeof ky;
  private readonly config: ApiClientConfig;
  private accessToken: string | undefined;
  private refreshToken: string | undefined;

  constructor(config: ApiClientConfig) {
    this.config = config;
    this.accessToken = config.accessToken;
    this.refreshToken = config.refreshToken;

    this.client = ky.create({
      prefixUrl: config.baseUrl,
      timeout: config.timeout ?? 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      hooks: {
        beforeRequest: [
          (request) => {
          if (this.accessToken) {
            request.headers.set('Authorization', `Bearer ${this.accessToken}`);
          }
        },
      ],
        afterResponse: [
          async (_request, _options, response) => {
          if (response.status === 401 && this.refreshToken) {
            try {
              await this.refreshAccessToken();
            } catch {
              this.config.onTokenExpired?.();
            }
          }
          return response;
        },
      ],
    },
  });

  // ==========================================================================
  // = 3.1 TOKEN MANAGEMENT ================================================
  // ==========================================================================

  public setTokens(tokens: JWTTokens): void {
    this.accessToken = tokens.accessToken;
    this.refreshToken = tokens.refreshToken;
  }

  public clearTokens(): void {
    this.accessToken = undefined;
    this.refreshToken = undefined;
  }

  private async refreshAccessToken(): Promise<void> {
    if (!this.refreshToken) return;

    try {
      const response = await this.client.post('auth/refresh', {
        json: { refreshToken: this.refreshToken },
      });

      const result = await response.json();
      const validated = validateWithZod(JWTTokensSchema, result);

      if (validated.success) {
        this.setTokens(validated.data);
      }
    } catch {
      this.clearTokens();
      throw new ApiError('Token refresh failed', 'AUTH_TOKEN_EXPIRED');
    }
  }

  // ==========================================================================
  // = 3.2 REQUEST HELPERS ===================================================
  // ==========================================================================

  private async request<T>(
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    url: string,
    options?: Omit<Options, 'method'> & { schema?: z.ZodType<T> }
  ): Promise<T> {
    try {
      const { schema, ...kyOptions } = options ?? {};
      const response = await this.client[method](url, kyOptions);
      const data = await response.json();

      if (!schema) {
        const validated = validateWithZod(schema, data);
        if (validated.success) {
          return validated.data;
        }
        throw new ApiError('Invalid response format', 'VALIDATION_ERROR', {
          fieldErrors: formatZodError(validated.errors),
          statusCode: response.status,
        });
      }

      return data as T;
    } catch (error) {
      if (error instanceof HTTPError) {
        try {
          const errorData = await error.response.json();
          const validated = validateWithZod(ApiErrorResponseSchema, errorData);
          
          if (validated.success) {
            throw ApiError.fromResponse(validated.data, error.response.status);
          }
        } catch {
          // Fall through
        }
        throw new ApiError(
          `Request failed: ${error.message}`,
          'INTERNAL_SERVER_ERROR',
          { statusCode: error.response.status }
        );
      }
      throw new ApiError('Request failed', 'INTERNAL_SERVER_ERROR');
    }
  }

  // ==========================================================================
  // = 4. AUTH ENDPOINTS =====================================================
  // ==========================================================================

  public async register(data: CreateUserDto): Promise<ApiSuccessResponse<{ user: User; tokens: JWTTokens }>> {
    return this.request('post', 'auth/register', {
      json: data,
    });
  }

  public async login(data: LoginDto): Promise<ApiSuccessResponse<{ user: User; tokens: JWTTokens }>> {
    const result = await this.request('post', 'auth/login', {
      json: data,
    });
    if (result.success && result.data.tokens) {
      this.setTokens(result.data.tokens);
    }
    return result;
  }

  public async logout(): Promise<ApiSuccessResponse<null>> {
    const result = await this.request('post', 'auth/logout');
    this.clearTokens();
    return result;
  }

  public async getCurrentUser(): Promise<ApiSuccessResponse<User>> {
    return this.request('get', 'users/me', {
      schema: ApiSuccessResponseSchema(UserSchema),
    });
  }

  // ==========================================================================
  // = 5. FASTING ENDPOINTS ===================================================
  // ==========================================================================

  public async startFasting(data: StartFastingDto): Promise<ApiSuccessResponse<FastingSession>> {
    return this.request('post', 'fasting/sessions', {
      json: data,
      schema: ApiSuccessResponseSchema(FastingSessionSchema),
    });
  }

  public async endFasting(
    sessionId: UUID | string,
    data: EndFastingDto
  ): Promise<ApiSuccessResponse<FastingSession>> {
    const id = validateUUID(sessionId);
    if (!id) throw new ApiError('Invalid session ID', 'INVALID_UUID');

    return this.request('put', `fasting/sessions/${id}/end`, {
      json: data,
      schema: ApiSuccessResponseSchema(FastingSessionSchema),
    });
  }

  public async getCurrentFastingSession(): Promise<ApiSuccessResponse<FastingSession | null>> {
    return this.request('get', 'fasting/sessions/current', {
      schema: ApiSuccessResponseSchema(FastingSessionSchema.nullable()),
    });
  }

  public async getFastingSessions(
    page = 1,
    pageSize = 20
  ): Promise<ApiSuccessResponse<PaginatedResponse<FastingSession>>> {
    return this.request('get', 'fasting/sessions', {
      searchParams: { page, pageSize },
    });
  }

  public async getFastingStats(): Promise<ApiSuccessResponse<FastingStats>> {
    return this.request('get', 'fasting/stats', {
      schema: ApiSuccessResponseSchema(FastingStatsSchema),
    });
  }

  // ==========================================================================
  // = 6. MEAL & DIET ENDPOINTS =============================================
  // ==========================================================================

  public async createMeal(data: CreateMealDto): Promise<ApiSuccessResponse<Meal>> {
    return this.request('post', 'meals', {
      json: data,
      schema: ApiSuccessResponseSchema(MealSchema),
    });
  }

  public async getMeals(
    page = 1,
    pageSize = 20
  ): Promise<ApiSuccessResponse<PaginatedResponse<Meal>>> {
    return this.request('get', 'meals', {
      searchParams: { page, pageSize },
    });
  }

  // ==========================================================================
  // = 7. POST & CONTENT ENDPOINTS ============================================
  // ==========================================================================

  public async createPost(data: CreatePostDto): Promise<ApiSuccessResponse<Post>> {
    return this.request('post', 'posts', {
      json: data,
      schema: ApiSuccessResponseSchema(PostSchema),
    });
  }

  public async getFeed(
    page = 1,
    pageSize = 20,
    category?: string
  ): Promise<ApiSuccessResponse<PaginatedResponse<PostPreview>>> {
    const searchParams = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      ...(category && { category }),
    });

    return this.request('get', 'posts/feed', {
      searchParams,
    });
  }

  public async getPost(postId: UUID | string): Promise<ApiSuccessResponse<Post>> {
    const id = validateUUID(postId);
    if (!id) throw new ApiError('Invalid post ID', 'INVALID_UUID');

    return this.request('get', `posts/${id}`, {
      schema: ApiSuccessResponseSchema(PostSchema),
    });
  }

  public async getPostPreview(
    postId: UUID | string
  ): Promise<ApiSuccessResponse<PostPreview>> {
    const id = validateUUID(postId);
    if (!id) throw new ApiError('Invalid post ID', 'INVALID_UUID');

    return this.request('get', `posts/${id}/preview`, {
      schema: ApiSuccessResponseSchema(PostPreviewSchema),
    });
  }

  public async likePost(postId: UUID | string): Promise<ApiSuccessResponse<Post>> {
    const id = validateUUID(postId);
    if (!id) throw new ApiError('Invalid post ID', 'INVALID_UUID');

    return this.request('post', `posts/${id}/like`, {
      schema: ApiSuccessResponseSchema(PostSchema),
    });
  }

  public async createComment(
    postId: UUID | string,
    data: CreateCommentDto
  ): Promise<ApiSuccessResponse<Comment>> {
    const id = validateUUID(postId);
    if (!id) throw new ApiError('Invalid post ID', 'INVALID_UUID');

    return this.request('post', `posts/${id}/comments`, {
      json: data,
      schema: ApiSuccessResponseSchema(CommentSchema),
    });
  }

  public async getPostComments(
    postId: UUID | string,
    page = 1,
    pageSize = 20
  ): Promise<ApiSuccessResponse<PaginatedResponse<Comment>>> {
    const id = validateUUID(postId);
    if (!id) throw new ApiError('Invalid post ID', 'INVALID_UUID');

    return this.request('get', `posts/${id}/comments`, {
      searchParams: { page, pageSize },
    });
  }

  // ==========================================================================
  // = 8. PAYMENT & SUBSCRIPTION ENDPOINTS ===================================
  // ==========================================================================

  public async purchaseContent(
    postId: UUID | string,
    paymentMethodId: string
  ): Promise<ApiSuccessResponse<{ transactionId: string; content: Post }>> {
    const id = validateUUID(postId);
    if (!id) throw new ApiError('Invalid post ID', 'INVALID_UUID');

    return this.request('post', 'payments/purchase-content', {
      json: { postId: id, paymentMethodId },
    });
  }

  // ==========================================================================
  // = 9. HEALTH & UTILITIES ================================================
  // ==========================================================================

  public async getHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'down';
    timestamp: string;
    services: Record<string, {
      status: 'healthy' | 'degraded' | 'down';
      latency?: number;
    }>;
  }> {
    return this.request('get', 'health');
  }
}

// ============================================================================
// = 10. EXPORT =============================================================
// ============================================================================

export default CoolAiApiClient;
export { CoolAiApiClient as ApiClient;
