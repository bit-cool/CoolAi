// ============================================================================
// COOLAI CONSTANTS - PRODUCTION-GRADE
// ============================================================================
// Application-wide constants, configuration defaults, and enums with strict type safety.
// ============================================================================

import type { FastingMode, FastingModeConfig } from './index';

// ============================================================================
// = 1. APPLICATION CONSTANTS =================================================
// ============================================================================

export const APP_NAME = 'CoolAi';
export const APP_DISPLAY_NAME = '酷爱';
export const APP_VERSION = '1.0.0';
export const APP_URL = 'https://coolai.app';

// ============================================================================
// = 2. FASTING MODE CONFIGURATIONS ===========================================
// ============================================================================

export const FASTING_MODES: Record<FastingMode, FastingModeConfig> = {
  '16:8': {
    mode: '16:8',
    fastingHours: 16 as any,
    eatingHours: 8 as any,
    label: '16:8 轻断食',
    description: '16小时禁食，8小时进食窗口',
  },
  '18:6': {
    mode: '18:6',
    fastingHours: 18 as any,
    eatingHours: 6 as any,
    label: '18:6 轻断食',
    description: '18小时禁食，6小时进食窗口',
  },
  OMAD: {
    mode: 'OMAD',
    fastingHours: 23 as any,
    eatingHours: 1 as any,
    label: '一日一餐',
    description: '24小时内只吃一餐',
  },
  '5:2': {
    mode: '5:2',
    fastingHours: 24 as any,
    eatingHours: 24 as any,
    label: '5:2 轻断食',
    description: '每周选2天严格控制热量摄入',
  },
  custom: {
    mode: 'custom',
    fastingHours: 16 as any,
    eatingHours: 8 as any,
    label: '自定义模式',
    description: '自定义您的断食时长',
  },
};

export const DEFAULT_FASTING_MODE: FastingMode = '16:8';
export const MIN_FASTING_DURATION_HOURS = 1;
export const MAX_FASTING_DURATION_HOURS = 48;

// ============================================================================
// = 3. PAGINATION CONSTANTS ==================================================
// ============================================================================

export const DEFAULT_PAGE_SIZE = 20;
export const MIN_PAGE_SIZE = 1;
export const MAX_PAGE_SIZE = 100;
export const MAX_TOTAL_PAGES = 1000;

// ============================================================================
// = 4. CONTENT & POST CONSTANTS ==============================================
// ============================================================================

export const DEFAULT_CONTENT_PREVIEW_PERCENTAGE = 70;
export const MIN_CONTENT_PREVIEW_PERCENTAGE = 20;
export const MAX_CONTENT_PREVIEW_PERCENTAGE = 90;

export const MAX_POST_TITLE_LENGTH = 200;
export const MAX_POST_CONTENT_LENGTH = 100000;
export const MAX_POST_MEDIA_COUNT = 50;
export const MAX_POST_TAGS_COUNT = 30;
export const MAX_TAG_LENGTH = 50;

export const MIN_PREMIUM_CONTENT_PRICE_CENTS = 99; // $0.99
export const MAX_PREMIUM_CONTENT_PRICE_CENTS = 9999; // $99.99

// ============================================================================
// = 5. USER & AUTH CONSTANTS =================================================
// ============================================================================

export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 50;

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export const JWT_ACCESS_TOKEN_EXPIRES_IN = '1h'; // 1 hour
export const JWT_REFRESH_TOKEN_EXPIRES_IN = '30d'; // 30 days

export const PASSWORD_REQUIREMENTS = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecial: false,
};

// ============================================================================
// = 6. WORKOUT & EXERCISE CONSTANTS ==========================================
// ============================================================================

export const MIN_WORKOUT_DURATION_MINUTES = 1;
export const MAX_WORKOUT_DURATION_MINUTES = 1440; // 24 hours max

export const MIN_HEART_RATE = 30;
export const MAX_HEART_RATE = 250;

export const ZONE_2_MIN_HEART_RATE_PERCENTAGE = 60;
export const ZONE_2_MAX_HEART_RATE_PERCENTAGE = 70;

// ============================================================================
// = 7. SLEEP & STRESS CONSTANTS ==============================================
// ============================================================================

export const MIN_SLEEP_DURATION_MINUTES = 10;
export const MAX_SLEEP_DURATION_MINUTES = 720; // 12 hours max

export const STRESS_LEVEL_MIN = 0;
export const STRESS_LEVEL_MAX = 5;

// ============================================================================
// = 8. PAYMENT & SUBSCRIPTION CONSTANTS ======================================
// ============================================================================

export const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'CNY', 'GBP', 'JPY'] as const;

export const STRIPE_SUPPORTED_COUNTRIES = [
  'US', 'CA', 'GB', 'DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'CH',
  'AU', 'NZ', 'SG', 'HK', 'JP',
] as const;

export const SUBSCRIPTION_TIER_PRICES = {
  basic: {
    monthly: 499 as any,  // $4.99
    yearly: 4999 as any, // $49.99 (2 months free)
  },
  pro: {
    monthly: 999 as any,  // $9.99
    yearly: 9999 as any, // $99.99 (2 months free)
  },
  premium: {
    monthly: 2999 as any, // $29.99
    yearly: 29999 as any, // $299.99
  },
};

export const CREATOR_REVENUE_SHARE_PERCENTAGE = 70;
export const PLATFORM_REVENUE_SHARE_PERCENTAGE = 30;

// ============================================================================
// = 9. MEDIA & STORAGE CONSTANTS =============================================
// ============================================================================

export const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
export const SUPPORTED_VIDEO_TYPES = ['video/mp4', 'video/webm'] as const;

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE_BYTES = 500 * 1024 * 1024; // 500 MB

// ============================================================================
// = 10. RATE LIMITING CONSTANTS ==============================================
// ============================================================================

export const RATE_LIMITS = {
  login: {
    window: 900, // 15 minutes
    maxRequests: 10,
  },
  register: {
    window: 3600, // 1 hour
    maxRequests: 5,
  },
  createPost: {
    window: 3600,
    maxRequests: 50,
  },
  purchase: {
    window: 3600,
    maxRequests: 20,
  },
};

// ============================================================================
// = 11. NOTIFICATION CONSTANTS ===============================================
// ============================================================================

export const NOTIFICATION_TYPES = [
  'like',
  'comment',
  'follow',
  'subscription',
  'content_purchase',
  'fasting_reminder',
  'fasting_completed',
  'workout_reminder',
  'payment_success',
  'payment_failed',
  'system',
] as const;

// ============================================================================
// = 12. ANALYTICS & METRICS ==================================================
// ============================================================================

export const ANALYTICS_EVENT_TYPES = [
  'page_view',
  'button_click',
  'content_view',
  'content_purchase',
  'subscription_start',
  'subscription_cancel',
  'fasting_start',
  'fasting_complete',
  'workout_log',
  'meal_log',
  'sleep_log',
  'social_like',
  'social_comment',
  'social_follow',
  'social_share',
] as const;

// ============================================================================
// = 13. FEED ALGORITHM WEIGHTS ===============================================
// ============================================================================

export const FEED_ALGORITHM_WEIGHTS = {
  recency: 0.25,
  engagement: 0.35,
  relevance: 0.20,
  subscription: 0.15,
  quality: 0.05,
};

export const FEED_MIN_FROM_SUBSCRIPTIONS = 5;
export const FEED_MAX_FROM_SAME_AUTHOR = 3;

// ============================================================================
// = 14. ERROR CODES ==========================================================
// ============================================================================

export const ERROR_CODES = {
  // Auth errors (1xxx)
  AUTH_UNAUTHORIZED: '1001',
  AUTH_FORBIDDEN: '1002',
  AUTH_INVALID_CREDENTIALS: '1003',
  AUTH_TOKEN_EXPIRED: '1004',
  AUTH_TOKEN_INVALID: '1005',
  AUTH_EMAIL_ALREADY_EXISTS: '1006',
  AUTH_USERNAME_ALREADY_EXISTS: '1007',
  AUTH_EMAIL_NOT_VERIFIED: '1008',

  // User errors (2xxx)
  USER_NOT_FOUND: '2001',
  USER_ALREADY_EXISTS: '2002',
  USER_INACTIVE: '2003',

  // Content errors (3xxx)
  POST_NOT_FOUND: '3001',
  POST_NOT_OWNED: '3002',
  POST_ALREADY_PURCHASED: '3003',
  POST_NOT_ACCESSIBLE: '3004',
  COMMENT_NOT_FOUND: '3005',
  COMMENT_NOT_OWNED: '3006',

  // Social errors (4xxx)
  ALREADY_FOLLOWING: '4001',
  NOT_FOLLOWING: '4002',
  CREATOR_NOT_FOUND: '4003',

  // Payment errors (5xxx)
  PAYMENT_FAILED: '5001',
  PAYMENT_CANCELLED: '5002',
  PAYMENT_METHOD_INVALID: '5003',
  INSUFFICIENT_FUNDS: '5004',
  SUBSCRIPTION_EXISTS: '5005',
  SUBSCRIPTION_NOT_FOUND: '5006',
  STRIPE_ERROR: '5007',

  // Validation errors (6xxx)
  VALIDATION_ERROR: '6001',
  INVALID_INPUT: '6002',
  MISSING_REQUIRED_FIELD: '6003',
  INVALID_UUID: '6004',

  // Rate limiting (7xxx)
  RATE_LIMITED: '7001',

  // Server errors (9xxx)
  INTERNAL_SERVER_ERROR: '9001',
  SERVICE_UNAVAILABLE: '9002',
  DATABASE_ERROR: '9003',
  EXTERNAL_SERVICE_ERROR: '9004',
} as const;

export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES];

// ============================================================================
// = 15. HEALTH CHECK CONSTANTS ===============================================
// ============================================================================

export const HEALTH_CHECK_INTERVAL_MS = 10000; // 10 seconds
export const HEALTH_CHECK_TIMEOUT_MS = 5000; // 5 seconds

export const DATABASE_HEALTHY = 'healthy';
export const DATABASE_DEGRADED = 'degraded';
export const DATABASE_DOWN = 'down';

export const REDIS_HEALTHY = 'healthy';
export const REDIS_DEGRADED = 'degraded';
export const REDIS_DOWN = 'down';

// ============================================================================
// = 16. EXPORT ALL ===========================================================
// ============================================================================

export const Constants = {
  APP_NAME,
  APP_DISPLAY_NAME,
  APP_VERSION,
  APP_URL,

  FASTING_MODES,
  DEFAULT_FASTING_MODE,
  MIN_FASTING_DURATION_HOURS,
  MAX_FASTING_DURATION_HOURS,

  DEFAULT_PAGE_SIZE,
  MIN_PAGE_SIZE,
  MAX_PAGE_SIZE,
  MAX_TOTAL_PAGES,

  DEFAULT_CONTENT_PREVIEW_PERCENTAGE,
  MIN_CONTENT_PREVIEW_PERCENTAGE,
  MAX_CONTENT_PREVIEW_PERCENTAGE,
  MAX_POST_TITLE_LENGTH,
  MAX_POST_CONTENT_LENGTH,
  MAX_POST_MEDIA_COUNT,
  MAX_POST_TAGS_COUNT,
  MAX_TAG_LENGTH,
  MIN_PREMIUM_CONTENT_PRICE_CENTS,
  MAX_PREMIUM_CONTENT_PRICE_CENTS,

  MIN_USERNAME_LENGTH,
  MAX_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  JWT_ACCESS_TOKEN_EXPIRES_IN,
  JWT_REFRESH_TOKEN_EXPIRES_IN,
  PASSWORD_REQUIREMENTS,

  MIN_WORKOUT_DURATION_MINUTES,
  MAX_WORKOUT_DURATION_MINUTES,
  MIN_HEART_RATE,
  MAX_HEART_RATE,
  ZONE_2_MIN_HEART_RATE_PERCENTAGE,
  ZONE_2_MAX_HEART_RATE_PERCENTAGE,

  MIN_SLEEP_DURATION_MINUTES,
  MAX_SLEEP_DURATION_MINUTES,
  STRESS_LEVEL_MIN,
  STRESS_LEVEL_MAX,

  SUPPORTED_CURRENCIES,
  STRIPE_SUPPORTED_COUNTRIES,
  SUBSCRIPTION_TIER_PRICES,
  CREATOR_REVENUE_SHARE_PERCENTAGE,
  PLATFORM_REVENUE_SHARE_PERCENTAGE,

  SUPPORTED_IMAGE_TYPES,
  SUPPORTED_VIDEO_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,

  RATE_LIMITS,
  NOTIFICATION_TYPES,
  ANALYTICS_EVENT_TYPES,
  FEED_ALGORITHM_WEIGHTS,
  FEED_MIN_FROM_SUBSCRIPTIONS,
  FEED_MAX_FROM_SAME_AUTHOR,

  ERROR_CODES,

  HEALTH_CHECK_INTERVAL_MS,
  HEALTH_CHECK_TIMEOUT_MS,
  DATABASE_HEALTHY,
  DATABASE_DEGRADED,
  DATABASE_DOWN,
  REDIS_HEALTHY,
  REDIS_DEGRADED,
  REDIS_DOWN,
};
