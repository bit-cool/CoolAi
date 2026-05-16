// ============================================================================
// COOLAI CORE TYPES - PRODUCTION-GRADE TYPE DEFINITIONS
// ============================================================================
// This file defines all the core domain types for the CoolAi application
// with strict null checks, boundary validations, and comprehensive type safety.
// ============================================================================

import { z } from 'zod';

// ============================================================================
// = 1. BASE TYPES & UTILITIES ================================================
// ============================================================================

/**
 * Branded type for type-safe identifiers.
 * Prevents accidental mixing of different ID types.
 */
export type Brand<T, K extends string> = T & { readonly __brand: K };

/**
 * UUID type for all database identifiers.
 * @example '550e8400-e29b-41d4-a716-446655440000'
 */
export type UUID = Brand<string, 'UUID'>;

/**
 * Timestamp type - always an ISO 8601 string.
 * @example '2024-01-01T12:00:00.000Z'
 */
export type ISO8601DateTime = Brand<string, 'ISO8601DateTime'>;

/**
 * Date-only ISO string.
 * @example '2024-01-01'
 */
export type ISODate = Brand<string, 'ISODate'>;

/**
 * Time-only ISO string (24h format).
 * @example '14:30:00'
 */
export type ISOTime = Brand<string, 'ISOTime'>;

/**
 * Money amount in smallest currency unit (cents for USD).
 * @example 999 = $9.99
 */
export type MoneyCents = Brand<number, 'MoneyCents'>;

/**
 * Positive integer type (greater than zero).
 */
export type PositiveInteger = Brand<number, 'PositiveInteger'>;

/**
 * Non-negative integer type (zero or greater).
 */
export type NonNegativeInteger = Brand<number, 'NonNegativeInteger'>;

// ============================================================================
// = 2. ZOD VALIDATION SCHEMAS ================================================
// ============================================================================

/**
 * UUID v4 Validation Schema.
 */
export const UUIDSchema = z
  .string()
  .uuid()
  .brand<'UUID'>()
  .describe('UUID v4 identifier');

/**
 * ISO 8601 DateTime Validation Schema.
 */
export const ISO8601DateTimeSchema = z
  .string()
  .datetime({ offset: true })
  .brand<'ISO8601DateTime'>()
  .describe('ISO 8601 compliant date-time string with timezone offset');

/**
 * ISO Date (YYYY-MM-DD) Validation Schema.
 */
export const ISODateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be in YYYY-MM-DD format')
  .brand<'ISODate'>()
  .describe('ISO date in YYYY-MM-DD format');

/**
 * ISO Time (HH:mm:ss) Validation Schema.
 */
export const ISOTimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/, 'Must be in HH:mm:ss format')
  .brand<'ISOTime'>()
  .describe('ISO time in HH:mm:ss format (24-hour)');

/**
 * MoneyCents Validation Schema.
 */
export const MoneyCentsSchema = z
  .number()
  .int()
  .min(0, 'Money cannot be negative')
  .max(1_000_000_000, 'Money amount exceeds maximum limit')
  .brand<'MoneyCents'>()
  .describe('Monetary amount in smallest currency unit (e.g., cents)');

/**
 * PositiveInteger Validation Schema.
 */
export const PositiveIntegerSchema = z
  .number()
  .int()
  .positive('Must be greater than zero')
  .brand<'PositiveInteger'>()
  .describe('Positive integer (greater than zero)');

/**
 * NonNegativeInteger Validation Schema.
 */
export const NonNegativeIntegerSchema = z
  .number()
  .int()
  .min(0, 'Cannot be negative')
  .brand<'NonNegativeInteger'>()
  .describe('Non-negative integer (zero or greater)');

/**
 * Safe string validation (no null/undefined/empty).
 */
export const NonEmptyStringSchema = z
  .string()
  .min(1, 'String cannot be empty')
  .max(50_000, 'String exceeds maximum length')
  .trim();

/**
 * Username validation.
 */
export const UsernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(50, 'Username cannot exceed 50 characters')
  .regex(
    /^[a-zA-Z0-9_]+$/,
    'Username can only contain letters, numbers, and underscores'
  )
  .describe('Unique username for user account');

/**
 * Email validation.
 */
export const EmailSchema = z
  .string()
  .email('Invalid email format')
  .min(5, 'Email too short')
  .max(255, 'Email too long')
  .describe('Valid email address');

/**
 * URL validation.
 */
export const URLSchema = z
  .string()
  .url('Invalid URL format')
  .max(2048, 'URL exceeds maximum length')
  .describe('Valid HTTP/HTTPS URL');

/**
 * Percentage validation (0-100, inclusive).
 */
export const PercentageSchema = z
  .number()
  .min(0, 'Percentage cannot be less than 0')
  .max(100, 'Percentage cannot be more than 100')
  .describe('Percentage value between 0 and 100');

// ============================================================================
// = 3. USER & AUTHENTICATION TYPES ===========================================
// ============================================================================

/**
 * User Role Enum.
 */
export enum UserRole {
  USER = 'user',
  CREATOR = 'creator',
  ADMIN = 'admin',
}

export const UserRoleSchema = z.nativeEnum(UserRole);

/**
 * User Entity Schema.
 */
export const UserSchema = z.object({
  id: UUIDSchema,
  email: EmailSchema,
  username: UsernameSchema,
  displayName: z.string().min(1).max(100).nullable().default(null),
  avatarUrl: URLSchema.nullable().default(null),
  bio: z.string().max(1000).nullable().default(null),
  role: UserRoleSchema.default(UserRole.USER),
  emailVerified: z.boolean().default(false),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
  lastLoginAt: ISO8601DateTimeSchema.nullable().default(null),
  isActive: z.boolean().default(true),
});

export type User = z.infer<typeof UserSchema>;

/**
 * Create User DTO Schema.
 */
export const CreateUserDtoSchema = z.object({
  email: EmailSchema,
  username: UsernameSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  displayName: z.string().min(1).max(100).optional(),
});

export type CreateUserDto = z.infer<typeof CreateUserDtoSchema>;

/**
 * Login DTO Schema.
 */
export const LoginDtoSchema = z.object({
  email: EmailSchema,
  password: NonEmptyStringSchema,
});

export type LoginDto = z.infer<typeof LoginDtoSchema>;

/**
 * JWT Tokens Schema.
 */
export const JWTTokensSchema = z.object({
  accessToken: NonEmptyStringSchema,
  refreshToken: NonEmptyStringSchema,
  expiresIn: PositiveIntegerSchema,
});

export type JWTTokens = z.infer<typeof JWTTokensSchema>;

// ============================================================================
// = 4. DIET & FASTING TYPES ==================================================
// ============================================================================

/**
 * Fasting Mode Enum.
 */
export enum FastingMode {
  MODE_16_8 = '16:8',
  MODE_18_6 = '18:6',
  MODE_OMAD = 'OMAD',
  MODE_5_2 = '5:2',
  CUSTOM = 'custom',
}

export const FastingModeSchema = z.nativeEnum(FastingMode);

/**
 * Fasting Session Status Enum.
 */
export enum FastingSessionStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export const FastingSessionStatusSchema = z.nativeEnum(FastingSessionStatus);

/**
 * Fasting Mode Config Schema.
 */
export const FastingModeConfigSchema = z.object({
  mode: FastingModeSchema,
  fastingHours: PositiveIntegerSchema,
  eatingHours: PositiveIntegerSchema,
  label: NonEmptyStringSchema,
  description: z.string().max(500).optional(),
});

export type FastingModeConfig = z.infer<typeof FastingModeConfigSchema>;

/**
 * Fasting Session Schema.
 */
export const FastingSessionSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  mode: FastingModeSchema,
  startTime: ISO8601DateTimeSchema,
  endTime: ISO8601DateTimeSchema.nullable().default(null),
  targetDurationMinutes: PositiveIntegerSchema, // Total target duration in minutes
  actualDurationMinutes: PositiveIntegerSchema.nullable().default(null),
  status: FastingSessionStatusSchema.default(FastingSessionStatus.ACTIVE),
  notes: z.string().max(1000).nullable().default(null),
  mood: z.enum(['great', 'good', 'okay', 'tired', 'difficult']).nullable().default(null),
  weightKg: z.number().positive().max(500).nullable().default(null),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type FastingSession = z.infer<typeof FastingSessionSchema>;

/**
 * Fasting Plan Schema (Recurring schedule).
 */
export const FastingPlanSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  name: NonEmptyStringSchema.max(100),
  mode: FastingModeSchema,
  targetStartTime: ISOTimeSchema, // e.g., '18:00:00'
  targetEndTime: ISOTimeSchema.nullable().default(null),
  fastingDays: z.array(z.number().int().min(0).max(6)).max(7).default([]), // 0 = Sunday
  reminderEnabled: z.boolean().default(true),
  notificationTimes: z.array(ISOTimeSchema).max(10).default([]),
  isActive: z.boolean().default(true),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type FastingPlan = z.infer<typeof FastingPlanSchema>;

/**
 * Start Fasting DTO Schema.
 */
export const StartFastingDtoSchema = z.object({
  mode: FastingModeSchema,
  customDurationMinutes: PositiveIntegerSchema.optional(), // Only for CUSTOM mode
  startTime: ISO8601DateTimeSchema.optional(), // Defaults to now
  notes: z.string().max(1000).optional(),
});

export type StartFastingDto = z.infer<typeof StartFastingDtoSchema>;

/**
 * End Fasting DTO Schema.
 */
export const EndFastingDtoSchema = z.object({
  notes: z.string().max(1000).optional(),
  mood: z.enum(['great', 'good', 'okay', 'tired', 'difficult']).optional(),
  weightKg: z.number().positive().max(500).optional(),
  endTime: ISO8601DateTimeSchema.optional(),
});

export type EndFastingDto = z.infer<typeof EndFastingDtoSchema>;

/**
 * Fasting Statistics Schema.
 */
export const FastingStatsSchema = z.object({
  totalSessions: NonNegativeIntegerSchema,
  completedSessions: NonNegativeIntegerSchema,
  cancelledSessions: NonNegativeIntegerSchema,
  streakDays: NonNegativeIntegerSchema,
  bestStreakDays: NonNegativeIntegerSchema,
  totalFastingHours: z.number().nonnegative(),
  averageSessionHours: z.number().nonnegative(),
  thisWeek: z.object({
    sessions: NonNegativeIntegerSchema,
    totalHours: z.number().nonnegative(),
  }),
  thisMonth: z.object({
    sessions: NonNegativeIntegerSchema,
    totalHours: z.number().nonnegative(),
  }),
  lastSession: FastingSessionSchema.nullable(),
  completionRate: PercentageSchema,
});

export type FastingStats = z.infer<typeof FastingStatsSchema>;

/**
 * Meal Type Enum.
 */
export enum MealType {
  BREAKFAST = 'breakfast',
  LUNCH = 'lunch',
  DINNER = 'dinner',
  SNACK = 'snack',
  DRINK = 'drink',
  OTHER = 'other',
}

export const MealTypeSchema = z.nativeEnum(MealType);

/**
 * Meal Schema.
 */
export const MealSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  name: NonEmptyStringSchema.max(200),
  type: MealTypeSchema,
  description: z.string().max(1000).nullable().default(null),
  calorieCount: PositiveIntegerSchema.nullable().default(null),
  proteinGrams: z.number().nonnegative().max(10000).nullable().default(null),
  carbsGrams: z.number().nonnegative().max(10000).nullable().default(null),
  fatGrams: z.number().nonnegative().max(10000).nullable().default(null),
  fiberGrams: z.number().nonnegative().max(10000).nullable().default(null),
  sugarGrams: z.number().nonnegative().max(10000).nullable().default(null),
  sodiumMg: z.number().nonnegative().max(100000).nullable().default(null),
  photoUrls: z.array(URLSchema).max(20).default([]),
  tags: z.array(NonEmptyStringSchema.max(50)).max(20).default([]),
  eatenAt: ISO8601DateTimeSchema,
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type Meal = z.infer<typeof MealSchema>;

/**
 * Create Meal DTO Schema.
 */
export const CreateMealDtoSchema = z.object({
  name: NonEmptyStringSchema.max(200),
  type: MealTypeSchema,
  description: z.string().max(1000).optional(),
  calorieCount: PositiveIntegerSchema.optional(),
  proteinGrams: z.number().nonnegative().max(10000).optional(),
  carbsGrams: z.number().nonnegative().max(10000).optional(),
  fatGrams: z.number().nonnegative().max(10000).optional(),
  fiberGrams: z.number().nonnegative().max(10000).optional(),
  sugarGrams: z.number().nonnegative().max(10000).optional(),
  sodiumMg: z.number().nonnegative().max(100000).optional(),
  photoUrls: z.array(URLSchema).max(20).default([]),
  tags: z.array(NonEmptyStringSchema.max(50)).max(20).default([]),
  eatenAt: ISO8601DateTimeSchema.optional(),
});

export type CreateMealDto = z.infer<typeof CreateMealDtoSchema>;

/**
 * Daily Nutrition Summary Schema.
 */
export const NutritionSummarySchema = z.object({
  date: ISODateSchema,
  totalCalories: NonNegativeIntegerSchema,
  totalProteinGrams: z.number().nonnegative(),
  totalCarbsGrams: z.number().nonnegative(),
  totalFatGrams: z.number().nonnegative(),
  totalSugarGrams: z.number().nonnegative(),
  mealsCount: NonNegativeIntegerSchema,
  fastingTimeHours: z.number().nonnegative(),
  isFastDay: z.boolean().default(false),
});

export type NutritionSummary = z.infer<typeof NutritionSummarySchema>;

// ============================================================================
// = 5. EXERCISE & WORKOUT TYPES ==============================================
// ============================================================================

/**
 * Workout Type Enum.
 */
export enum WorkoutType {
  STRENGTH = 'strength',
  CARDIO = 'cardio',
  HIIT = 'hiit',
  ZONE2 = 'zone2',
  YOGA = 'yoga',
  FLEXIBILITY = 'flexibility',
  RECOVERY = 'recovery',
  OTHER = 'other',
}

export const WorkoutTypeSchema = z.nativeEnum(WorkoutType);

/**
 * Workout Session Schema.
 */
export const WorkoutSessionSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  type: WorkoutTypeSchema,
  name: NonEmptyStringSchema.max(200),
  description: z.string().max(2000).nullable().default(null),
  durationMinutes: PositiveIntegerSchema,
  caloriesBurned: PositiveIntegerSchema.nullable().default(null),
  heartRateAvg: z.number().positive().max(250).nullable().default(null),
  heartRateMax: z.number().positive().max(250).nullable().default(null),
  zone2Minutes: PositiveIntegerSchema.nullable().default(null),
  notes: z.string().max(1000).nullable().default(null),
  photoUrls: z.array(URLSchema).max(20).default([]),
  startedAt: ISO8601DateTimeSchema,
  completedAt: ISO8601DateTimeSchema.nullable().default(null),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type WorkoutSession = z.infer<typeof WorkoutSessionSchema>;

/**
 * Create Workout DTO Schema.
 */
export const CreateWorkoutDtoSchema = z.object({
  type: WorkoutTypeSchema,
  name: NonEmptyStringSchema.max(200),
  description: z.string().max(2000).optional(),
  durationMinutes: PositiveIntegerSchema,
  caloriesBurned: PositiveIntegerSchema.optional(),
  heartRateAvg: z.number().positive().max(250).optional(),
  heartRateMax: z.number().positive().max(250).optional(),
  zone2Minutes: PositiveIntegerSchema.optional(),
  notes: z.string().max(1000).optional(),
  photoUrls: z.array(URLSchema).max(20).default([]),
  startedAt: ISO8601DateTimeSchema.optional(),
});

export type CreateWorkoutDto = z.infer<typeof CreateWorkoutDtoSchema>;

// ============================================================================
// = 6. SOCIAL & CONTENT TYPES ================================================
// ============================================================================

/**
 * Post Category Enum.
 */
export enum PostCategory {
  DIET = 'diet',
  EXERCISE = 'exercise',
  SLEEP = 'sleep',
  STRESS = 'stress',
  GENERAL = 'general',
  RECIPE = 'recipe',
  TIP = 'tip',
  MOTIVATION = 'motivation',
}

export const PostCategorySchema = z.nativeEnum(PostCategory);

/**
 * Post Visibility Enum.
 */
export enum PostVisibility {
  PUBLIC = 'public',
  FOLLOWERS_ONLY = 'followers_only',
  SUBSCRIBERS_ONLY = 'subscribers_only',
  PRIVATE = 'private',
}

export const PostVisibilitySchema = z.nativeEnum(PostVisibility);

/**
 * Post Entity Schema.
 */
export const PostSchema = z.object({
  id: UUIDSchema,
  authorId: UUIDSchema,
  title: NonEmptyStringSchema.max(200),
  content: NonEmptyStringSchema.max(100000),
  category: PostCategorySchema,
  visibility: PostVisibilitySchema.default(PostVisibility.PUBLIC),
  mediaUrls: z.array(URLSchema).max(50).default([]),
  tags: z.array(NonEmptyStringSchema.max(50)).max(30).default([]),
  
  // Premium/Paid content
  isPremium: z.boolean().default(false),
  priceCents: MoneyCentsSchema.nullable().default(null),
  previewPercentage: PercentageSchema.default(70), // Free preview percentage
  
  // Engagement metrics
  likeCount: NonNegativeIntegerSchema.default(0),
  commentCount: NonNegativeIntegerSchema.default(0),
  shareCount: NonNegativeIntegerSchema.default(0),
  viewCount: NonNegativeIntegerSchema.default(0),
  purchaseCount: NonNegativeIntegerSchema.default(0),
  
  // Quality scores for feed algorithm
  qualityScore: z.number().min(0).max(100).default(50),
  trendingScore: z.number().min(0).max(100).default(0),
  
  // Timestamps
  publishedAt: ISO8601DateTimeSchema.nullable().default(null),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
  
  // Soft delete
  isDeleted: z.boolean().default(false),
});

export type Post = z.infer<typeof PostSchema>;

/**
 * Post Preview Schema (for 70% preview).
 */
export const PostPreviewSchema = z.object({
  id: UUIDSchema,
  authorId: UUIDSchema,
  author: UserSchema.pick({
    id: true,
    username: true,
    displayName: true,
    avatarUrl: true,
  }),
  title: NonEmptyStringSchema.max(200),
  previewContent: NonEmptyStringSchema,
  previewEndIndex: PositiveIntegerSchema,
  hasMore: z.boolean(),
  category: PostCategorySchema,
  mediaUrls: z.array(URLSchema).max(50).default([]),
  tags: z.array(NonEmptyStringSchema.max(50)).max(30).default([]),
  isPremium: z.boolean(),
  priceCents: MoneyCentsSchema.nullable(),
  likeCount: NonNegativeIntegerSchema,
  commentCount: NonNegativeIntegerSchema,
  viewCount: NonNegativeIntegerSchema,
  isPurchased: z.boolean().default(false),
  publishedAt: ISO8601DateTimeSchema.nullable(),
  createdAt: ISO8601DateTimeSchema,
});

export type PostPreview = z.infer<typeof PostPreviewSchema>;

/**
 * Create Post DTO Schema.
 */
export const CreatePostDtoSchema = z.object({
  title: NonEmptyStringSchema.max(200),
  content: NonEmptyStringSchema.max(100000),
  category: PostCategorySchema,
  visibility: PostVisibilitySchema.optional(),
  mediaUrls: z.array(URLSchema).max(50).optional(),
  tags: z.array(NonEmptyStringSchema.max(50)).max(30).optional(),
  isPremium: z.boolean().optional(),
  priceCents: MoneyCentsSchema.optional(),
  previewPercentage: PercentageSchema.optional(),
  publishNow: z.boolean().default(true),
});

export type CreatePostDto = z.infer<typeof CreatePostDtoSchema>;

/**
 * Comment Entity Schema.
 */
export const CommentSchema = z.object({
  id: UUIDSchema,
  postId: UUIDSchema,
  authorId: UUIDSchema,
  parentCommentId: UUIDSchema.nullable().default(null), // For replies
  content: NonEmptyStringSchema.max(5000),
  likeCount: NonNegativeIntegerSchema.default(0),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
  isDeleted: z.boolean().default(false),
});

export type Comment = z.infer<typeof CommentSchema>;

/**
 * Create Comment DTO Schema.
 */
export const CreateCommentDtoSchema = z.object({
  content: NonEmptyStringSchema.max(5000),
  parentCommentId: UUIDSchema.optional(),
});

export type CreateCommentDto = z.infer<typeof CreateCommentDtoSchema>;

/**
 * Creator Profile Schema.
 */
export const CreatorProfileSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  bio: z.string().max(2000).nullable().default(null),
  specialties: z.array(NonEmptyStringSchema.max(100)).max(20).default([]),
  socialLinks: z
    .object({
      website: URLSchema.nullable(),
      instagram: URLSchema.nullable(),
      twitter: URLSchema.nullable(),
      youtube: URLSchema.nullable(),
      linkedin: URLSchema.nullable(),
    })
    .default({}),
  subscriberCount: NonNegativeIntegerSchema.default(0),
  postCount: NonNegativeIntegerSchema.default(0),
  verified: z.boolean().default(false),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type CreatorProfile = z.infer<typeof CreatorProfileSchema>;

/**
 * Subscription Tier Enum.
 */
export enum SubscriptionTier {
  BASIC = 'basic',
  PRO = 'pro',
  PREMIUM = 'premium',
}

export const SubscriptionTierSchema = z.nativeEnum(SubscriptionTier);

/**
 * Subscription Entity Schema.
 */
export const SubscriptionSchema = z.object({
  id: UUIDSchema,
  subscriberId: UUIDSchema,
  creatorId: UUIDSchema,
  tier: SubscriptionTierSchema,
  priceCents: MoneyCentsSchema,
  currency: z.string().min(3).max(3).default('USD'),
  startsAt: ISO8601DateTimeSchema,
  endsAt: ISO8601DateTimeSchema.nullable().default(null),
  autoRenew: z.boolean().default(true),
  status: z.enum(['active', 'cancelled', 'expired', 'past_due']),
  paymentMethodId: UUIDSchema.nullable().default(null),
  stripeSubscriptionId: z.string().nullable().default(null),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type Subscription = z.infer<typeof SubscriptionSchema>;

/**
 * Content Purchase Schema.
 */
export const ContentPurchaseSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  postId: UUIDSchema,
  priceCents: MoneyCentsSchema,
  currency: z.string().min(3).max(3).default('USD'),
  purchasedAt: ISO8601DateTimeSchema,
  paymentMethod: z.string().nullable().default(null),
  stripePaymentIntentId: z.string().nullable().default(null),
});

export type ContentPurchase = z.infer<typeof ContentPurchaseSchema>;

// ============================================================================
// = 7. SLEEP & STRESS TYPES ==================================================
// ============================================================================

/**
 * Sleep Quality Enum.
 */
export enum SleepQuality {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
}

export const SleepQualitySchema = z.nativeEnum(SleepQuality);

/**
 * Sleep Session Schema.
 */
export const SleepSessionSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  bedtime: ISO8601DateTimeSchema,
  wakeTime: ISO8601DateTimeSchema.nullable().default(null),
  durationMinutes: PositiveIntegerSchema.nullable().default(null),
  quality: SleepQualitySchema.nullable().default(null),
  deepSleepMinutes: PositiveIntegerSchema.nullable().default(null),
  lightSleepMinutes: PositiveIntegerSchema.nullable().default(null),
  remSleepMinutes: PositiveIntegerSchema.nullable().default(null),
  awakeMinutes: PositiveIntegerSchema.nullable().default(null),
  notes: z.string().max(1000).nullable().default(null),
  tags: z.array(NonEmptyStringSchema.max(50)).max(10).default([]),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type SleepSession = z.infer<typeof SleepSessionSchema>;

/**
 * Stress Level Enum (0-10 scale).
 */
export enum StressLevel {
  VERY_LOW = 0,
  LOW = 1,
  MILD = 2,
  MODERATE = 3,
  HIGH = 4,
  VERY_HIGH = 5,
}

export const StressLevelSchema = z.nativeEnum(StressLevel);

/**
 * Stress Journal Entry Schema.
 */
export const StressJournalSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  stressLevel: StressLevelSchema,
  notes: z.string().max(5000).nullable().default(null),
  triggers: z.array(NonEmptyStringSchema.max(100)).max(20).default([]),
  copingStrategies: z.array(NonEmptyStringSchema.max(100)).max(20).default([]),
  meditationMinutes: PositiveIntegerSchema.nullable().default(null),
  breathingMinutes: PositiveIntegerSchema.nullable().default(null),
  walkMinutes: PositiveIntegerSchema.nullable().default(null),
  journalTime: ISO8601DateTimeSchema,
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type StressJournal = z.infer<typeof StressJournalSchema>;

// ============================================================================
// = 8. PAYMENT & TRANSACTION TYPES ===========================================
// ============================================================================

/**
 * Payment Provider Enum.
 */
export enum PaymentProvider {
  STRIPE = 'stripe',
  ALIPAY = 'alipay',
  WECHAT_PAY = 'wechat_pay',
  APPLE_PAY = 'apple_pay',
  GOOGLE_PAY = 'google_pay',
}

export const PaymentProviderSchema = z.nativeEnum(PaymentProvider);

/**
 * Payment Status Enum.
 */
export enum PaymentStatus {
  PENDING = 'pending',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled',
}

export const PaymentStatusSchema = z.nativeEnum(PaymentStatus);

/**
 * Payment Intent Schema.
 */
export const PaymentIntentSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  amountCents: MoneyCentsSchema,
  currency: z.string().min(3).max(3).default('USD'),
  provider: PaymentProviderSchema,
  providerPaymentId: z.string().nullable().default(null),
  clientSecret: z.string().nullable().default(null),
  status: PaymentStatusSchema.default(PaymentStatus.PENDING),
  type: z.enum(['content', 'subscription', 'donation']),
  metadata: z.record(z.unknown()).default({}),
  createdAt: ISO8601DateTimeSchema,
  updatedAt: ISO8601DateTimeSchema,
});

export type PaymentIntent = z.infer<typeof PaymentIntentSchema>;

/**
 * Create Payment Intent DTO for Content Purchase.
 */
export const CreateContentPaymentIntentDtoSchema = z.object({
  postId: UUIDSchema,
  provider: PaymentProviderSchema,
});

export type CreateContentPaymentIntentDto = z.infer<
  typeof CreateContentPaymentIntentDtoSchema
>;

/**
 * Create Subscription Payment Intent DTO.
 */
export const CreateSubscriptionPaymentIntentDtoSchema = z.object({
  creatorId: UUIDSchema,
  tier: SubscriptionTierSchema,
  provider: PaymentProviderSchema,
});

export type CreateSubscriptionPaymentIntentDto = z.infer<
  typeof CreateSubscriptionPaymentIntentDtoSchema
>;

// ============================================================================
// = 9. API RESPONSE TYPES ====================================================
// ============================================================================

/**
 * Standard API Response Schema (Success).
 */
export const ApiSuccessResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    meta: z
      .object({
        page: PositiveIntegerSchema.optional(),
        pageSize: PositiveIntegerSchema.optional(),
        total: NonNegativeIntegerSchema.optional(),
        totalPages: NonNegativeIntegerSchema.optional(),
        hasNext: z.boolean().optional(),
        hasPrev: z.boolean().optional(),
      })
      .optional(),
  });

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalPages?: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  };
};

/**
 * Standard API Response Schema (Error).
 */
export const ApiErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.unknown()).optional(),
    fieldErrors: z.record(z.array(z.string())).optional(),
  }),
});

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;

/**
 * Paginated Response Schema.
 */
export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    total: NonNegativeIntegerSchema,
    page: PositiveIntegerSchema,
    pageSize: PositiveIntegerSchema,
    totalPages: NonNegativeIntegerSchema,
    hasNext: z.boolean(),
    hasPrev: z.boolean(),
  });

export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

// ============================================================================
// = 10. EXPORT ALL ===========================================================
// ============================================================================

export * from './validators';
export * from './constants';
export * from './helpers';
