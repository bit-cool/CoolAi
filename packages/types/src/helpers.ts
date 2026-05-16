// ============================================================================
// COOLAI HELPERS - PRODUCTION-GRADE UTILITIES
// ============================================================================
// Reusable utility functions for formatting, calculations, and business logic.
// ============================================================================

import {
  isDefined,
  isFiniteNumber,
  clampNumber,
  validateNonNegativeInteger,
  validateMoneyCents,
  validatePositiveInteger,
  nowISO,
} from './validators';
import {
  FASTING_MODES,
  MIN_FASTING_DURATION_HOURS,
  MAX_FASTING_DURATION_HOURS,
} from './constants';
import type {
  FastingMode,
  FastingSession,
  FastingSessionStatus,
  FastingStats,
  MoneyCents,
  ISO8601DateTime,
  UUID,
} from './index';

// ============================================================================
// = 1. DATE & TIME HELPERS ===================================================
// ============================================================================

/**
 * Formats a date-time to localized string.
 * @param date - ISO date string or Date object
 * @param locale - Locale string (default: 'zh-CN')
 * @returns Formatted date string
 */
export function formatDateTime(
  date: string | Date,
  locale: string = 'zh-CN'
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (!isFiniteNumber(d.getTime())) {
    return '';
  }

  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats a date to relative time (e.g., "5 minutes ago").
 * @param date - ISO date string or Date object
 * @param locale - Locale string (default: 'zh-CN')
 * @returns Relative time string
 */
export function formatRelativeTime(
  date: string | Date,
  locale: string = 'zh-CN'
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) {
    return locale === 'zh-CN' ? '刚刚' : 'just now';
  }
  if (diffMin < 60) {
    return locale === 'zh-CN'
      ? `${diffMin}分钟前`
      : `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  }
  if (diffHour < 24) {
    return locale === 'zh-CN'
      ? `${diffHour}小时前`
      : `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
  }
  if (diffDay < 30) {
    return locale === 'zh-CN'
      ? `${diffDay}天前`
      : `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  }

  return formatDateTime(date, locale);
}

/**
 * Formats a duration in minutes to readable string.
 * @param minutes - Duration in minutes
 * @param locale - Locale string (default: 'zh-CN')
 * @returns Formatted duration
 */
export function formatDuration(
  minutes: number,
  locale: string = 'zh-CN'
): string {
  if (!isFiniteNumber(minutes) || minutes < 0) {
    return '';
  }

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (locale === 'zh-CN') {
    if (hours === 0) {
      return `${mins}分钟`;
    }
    if (mins === 0) {
      return `${hours}小时`;
    }
    return `${hours}小时${mins}分钟`;
  }

  if (hours === 0) {
    return `${mins} minute${mins !== 1 ? 's' : ''}`;
  }
  if (mins === 0) {
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  }
  return `${hours} hour${hours !== 1 ? 's' : ''} ${mins} minute${mins !== 1 ? 's' : ''}`;
}

/**
 * Calculates time remaining in fasting session.
 * @param startTime - Session start time
 * @param targetDurationMinutes - Target duration in minutes
 * @returns Object with hours, minutes, seconds, and progress
 */
export function calculateFastingProgress(
  startTime: ISO8601DateTime | Date,
  targetDurationMinutes: number
): {
  hours: number;
  minutes: number;
  seconds: number;
  elapsedHours: number;
  elapsedMinutes: number;
  elapsedSeconds: number;
  progress: number;
  isComplete: boolean;
} {
  const start = typeof startTime === 'string' ? new Date(startTime) : startTime;
  const now = new Date();
  const elapsedMs = now.getTime() - start.getTime();
  const elapsedSec = Math.floor(elapsedMs / 1000);
  const elapsedMin = Math.floor(elapsedSec / 60);
  const elapsedHours = Math.floor(elapsedMin / 60);
  
  const targetMs = targetDurationMinutes * 60 * 1000;
  const remainingMs = Math.max(0, targetMs - elapsedMs);
  const remainingSec = Math.floor(remainingMs / 1000);
  const remainingMin = Math.floor(remainingSec / 60);
  const remainingHours = Math.floor(remainingMin / 60);

  const progress = Math.min(1, Math.max(0, elapsedMs / targetMs));
  const isComplete = elapsedMs >= targetMs;

  return {
    hours: remainingHours,
    minutes: remainingMin % 60,
    seconds: remainingSec % 60,
    elapsedHours: elapsedHours,
    elapsedMinutes: elapsedMin % 60,
    elapsedSeconds: elapsedSec % 60,
    progress,
    isComplete,
  };
}

/**
 * Gets the fasting duration in minutes for a given mode.
 * @param mode - Fasting mode
 * @param customDuration - Custom duration (for custom mode)
 * @returns Duration in minutes
 */
export function getFastingDuration(
  mode: FastingMode,
  customDuration?: number
): number {
  if (mode === 'custom' && isDefined(customDuration)) {
    const customMins = validatePositiveInteger(customDuration);
    if (customMins !== null) {
      const hours = customMins / 60;
      const clampedHours = clampNumber(
        hours,
        MIN_FASTING_DURATION_HOURS,
        MAX_FASTING_DURATION_HOURS
      );
      return Math.round(clampedHours * 60);
    }
  }

  const config = FASTING_MODES[mode];
  return config.fastingHours * 60;
}

/**
 * Calculates the target end time for a fasting session.
 * @param startTime - Start time
 * @param mode - Fasting mode
 * @param customDuration - Custom duration (optional)
 * @returns Target end time as ISO string
 */
export function calculateFastingEndTime(
  startTime: ISO8601DateTime | Date,
  mode: FastingMode,
  customDuration?: number
): ISO8601DateTime {
  const start = typeof startTime === 'string' ? new Date(startTime) : startTime;
  const durationMinutes = getFastingDuration(mode, customDuration);
  const endTime = new Date(start.getTime() + durationMinutes * 60 * 1000);
  return endTime.toISOString() as ISO8601DateTime;
}

// ============================================================================
// = 2. CURRENCY & MONEY HELPERS ==============================================
// ============================================================================

/**
 * Formats cents to currency string.
 * @param cents - Amount in cents
 * @param currency - Currency code (default: 'USD')
 * @param locale - Locale string (default: 'zh-CN')
 * @returns Formatted currency string
 */
export function formatCurrency(
  cents: MoneyCents | number,
  currency: string = 'USD',
  locale: string = 'zh-CN'
): string {
  const amount = validateMoneyCents(cents);
  if (amount === null) {
    return '¥0.00'; // Fallback
  }

  const dollars = amount / 100;

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(dollars);
  } catch {
    // Fallback to simple formatting
    const symbol = currency === 'CNY' ? '¥' : currency === 'USD' ? '$' : currency;
    return `${symbol}${dollars.toFixed(2)}`;
  }
}

/**
 * Calculates revenue split between creator and platform.
 * @param priceCents - Total price in cents
 * @param creatorSharePercent - Creator share percentage (default: 70)
 * @returns Object with creator and platform shares
 */
export function calculateRevenueSplit(
  priceCents: MoneyCents | number,
  creatorSharePercent: number = 70
): {
  creatorShare: MoneyCents;
  platformShare: MoneyCents;
  total: MoneyCents;
} {
  const total = validateMoneyCents(priceCents);
  if (total === null) {
    return {
      creatorShare: 0 as MoneyCents,
      platformShare: 0 as MoneyCents,
      total: 0 as MoneyCents,
    };
  }

  const share = clampNumber(creatorSharePercent, 0, 100);
  const creatorShare = Math.round(total * (share / 100)) as MoneyCents;
  const platformShare = (total - creatorShare) as MoneyCents;

  return { creatorShare, platformShare, total };
}

// ============================================================================
// = 3. STRING & TEXT HELPERS =================================================
// ============================================================================

/**
 * Capitalizes the first letter of a string.
 * @param str - String to capitalize
 * @returns Capitalized string
 */
export function capitalizeFirst(str: string): string {
  if (!str || str.length === 0) {
    return '';
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Slugifies a string for URLs.
 * @param str - String to slugify
 * @returns Slugified string
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
    .slice(0, 100);
}

/**
 * Counts words in a string.
 * @param str - String to count
 * @returns Word count
 */
export function countWords(str: string): number {
  if (!str || str.trim() === '') {
    return 0;
  }
  return str.trim().split(/\s+/).length;
}

/**
 * Generates a summary from content by taking first N sentences.
 * @param content - Full content
 * @param maxSentences - Maximum sentences (default: 3)
 * @returns Summary
 */
export function generateContentSummary(content: string, maxSentences: number = 3): string {
  if (!content || content.trim() === '') {
    return '';
  }

  const sentences = content
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const summary = sentences.slice(0, maxSentences).join('. ');
  return summary.length > 0 ? summary + '.' : content.slice(0, 200);
}

// ============================================================================
// = 4. COLLECTION HELPERS ====================================================
// ============================================================================

/**
 * Groups an array by a key function.
 * @param arr - Array to group
 * @param keyFn - Function to extract key from item
 * @returns Grouped object
 */
export function groupBy<T, K extends string | number>(
  arr: T[],
  keyFn: (item: T) => K
): Record<K, T[]> {
  const result = {} as Record<K, T[]>;
  
  for (const item of arr) {
    const key = keyFn(item);
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(item);
  }

  return result;
}

/**
 * Creates a map from an array by a key function.
 * @param arr - Array to map
 * @param keyFn - Function to extract key from item
 * @returns Map
 */
export function keyBy<T, K extends string | number>(
  arr: T[],
  keyFn: (item: T) => K
): Record<K, T> {
  const result = {} as Record<K, T>;
  
  for (const item of arr) {
    result[keyFn(item)] = item;
  }

  return result;
}

/**
 * Paginates an array.
 * @param arr - Array to paginate
 * @param page - Page number (1-indexed)
 * @param pageSize - Items per page
 * @returns Paginated result
 */
export function paginateArray<T>(
  arr: T[],
  page: number,
  pageSize: number
): {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
} {
  const validatedPage = validateNonNegativeInteger(page) ?? 1;
  const validatedPageSize = validateNonNegativeInteger(pageSize) ?? 20;
  
  const safePage = Math.max(1, validatedPage);
  const safePageSize = clampNumber(validatedPageSize, 1, 100);

  const total = arr.length;
  const totalPages = Math.ceil(total / safePageSize);
  const startIndex = (safePage - 1) * safePageSize;
  const endIndex = startIndex + safePageSize;

  return {
    items: arr.slice(startIndex, endIndex),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
    hasNext: endIndex < total,
    hasPrev: safePage > 1,
  };
}

// ============================================================================
// = 5. FASTING STATS HELPERS =================================================
// ============================================================================

/**
 * Calculates fasting statistics from sessions.
 * @param sessions - Fasting sessions
 * @returns Calculated statistics
 */
export function calculateFastingStats(
  sessions: FastingSession[]
): Omit<FastingStats, 'lastSession'> {
  const total = validateNonNegativeInteger(sessions.length) ?? 0;
  const completed = sessions.filter((s) => s.status === 'completed').length;
  const cancelled = sessions.filter((s) => s.status === 'cancelled').length;

  let totalFastingMinutes = 0;
  let thisWeekMinutes = 0;
  let thisMonthMinutes = 0;
  let thisWeekCount = 0;
  let thisMonthCount = 0;

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  for (const session of sessions) {
    const duration = session.actualDurationMinutes ?? 0;
    totalFastingMinutes += duration;

    const startTime = new Date(session.startTime);
    if (startTime >= weekAgo) {
      thisWeekMinutes += duration;
      thisWeekCount++;
    }
    if (startTime >= monthAgo) {
      thisMonthMinutes += duration;
      thisMonthCount++;
    }
  }

  const completionRate = total > 0 ? (completed / total) * 100 : 0;
  const avgSessionMinutes =
    completed > 0 ? Math.round(totalFastingMinutes / completed) : 0;

  // Calculate streak (simplified)
  const streakDays = calculateStreakDays(sessions);
  const bestStreakDays = calculateBestStreakDays(sessions);

  return {
    totalSessions: total as any,
    completedSessions: completed as any,
    cancelledSessions: cancelled as any,
    streakDays: streakDays as any,
    bestStreakDays: bestStreakDays as any,
    totalFastingHours: totalFastingMinutes / 60,
    averageSessionHours: avgSessionMinutes / 60,
    thisWeek: {
      sessions: thisWeekCount as any,
      totalHours: thisWeekMinutes / 60,
    },
    thisMonth: {
      sessions: thisMonthCount as any,
      totalHours: thisMonthMinutes / 60,
    },
    completionRate: completionRate as any,
  };
}

/**
 * Calculates current streak in days.
 * @param sessions - Fasting sessions
 * @returns Streak in days
 */
function calculateStreakDays(sessions: FastingSession[]): number {
  if (sessions.length === 0) {
    return 0;
  }

  const completedSessions = sessions
    .filter((s) => s.status === 'completed')
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  if (completedSessions.length === 0) {
    return 0;
  }

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (const session of completedSessions) {
    const sessionDate = new Date(session.startTime);
    sessionDate.setHours(0, 0, 0, 0);

    const diffDays = Math.round(
      (currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === streak) {
      streak++;
    } else if (diffDays > streak) {
      break;
    }
  }

  return streak;
}

/**
 * Calculates best ever streak in days.
 * @param sessions - Fasting sessions
 * @returns Best streak in days
 */
function calculateBestStreakDays(sessions: FastingSession[]): number {
  if (sessions.length === 0) {
    return 0;
  }

  const completedSessions = sessions
    .filter((s) => s.status === 'completed')
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  if (completedSessions.length === 0) {
    return 0;
  }

  let bestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < completedSessions.length; i++) {
    const prev = new Date(completedSessions[i - 1].startTime);
    const curr = new Date(completedSessions[i].startTime);
    
    prev.setHours(0, 0, 0, 0);
    curr.setHours(0, 0, 0, 0);

    const diffDays = Math.round(
      (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 1) {
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else if (diffDays > 1) {
      currentStreak = 1;
    }
  }

  return bestStreak;
}

// ============================================================================
// = 6. PERFORMANCE HELPERS ===================================================
// ============================================================================

/**
 * Debounces a function.
 * @param fn - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Throttles a function.
 * @param fn - Function to throttle
 * @param limit - Limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let lastCall = 0;

  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= limit) {
      fn(...args);
      lastCall = now;
    }
  };
}

/**
 * Measures execution time of a function.
 * @param fn - Function to measure
 * @param label - Label for console output
 * @returns Function result
 */
export async function measureTime<T>(
  fn: () => T | Promise<T>,
  label: string = 'Execution'
): Promise<T> {
  const start = performance.now();
  
  try {
    const result = await fn();
    const end = performance.now();
    console.log(`[${label}] ${(end - start).toFixed(2)}ms`);
    return result;
  } catch (error) {
    const end = performance.now();
    console.error(`[${label}] Failed after ${(end - start).toFixed(2)}ms`);
    throw error;
  }
}

// ============================================================================
// = 7. VALIDATION HELPERS ====================================================
// ============================================================================

/**
 * Validates an email address.
 * @param email - Email to validate
 * @returns True if valid
 */
export function isValidEmail(email: string): boolean {
  if (!email || email.length === 0) {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates a URL.
 * @param url - URL to validate
 * @returns True if valid
 */
export function isValidUrl(url: string): boolean {
  if (!url || url.length === 0) {
    return false;
  }
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates password strength.
 * @param password - Password to validate
 * @returns Object with isValid and issues
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  if (!password || password.length < 8) {
    issues.push('密码至少需要8个字符');
  }
  if (!/[a-z]/.test(password)) {
    issues.push('密码需要包含小写字母');
  }
  if (!/[A-Z]/.test(password)) {
    issues.push('密码需要包含大写字母');
  }
  if (!/[0-9]/.test(password)) {
    issues.push('密码需要包含数字');
  }

  return {
    isValid: issues.length === 0,
    issues,
  };
}

// ============================================================================
// = 8. EXPORT ALL ============================================================
// ============================================================================

export const Helpers = {
  formatDateTime,
  formatRelativeTime,
  formatDuration,
  calculateFastingProgress,
  getFastingDuration,
  calculateFastingEndTime,
  formatCurrency,
  calculateRevenueSplit,
  capitalizeFirst,
  slugify,
  countWords,
  generateContentSummary,
  groupBy,
  keyBy,
  paginateArray,
  calculateFastingStats,
  debounce,
  throttle,
  measureTime,
  isValidEmail,
  isValidUrl,
  validatePasswordStrength,
};
