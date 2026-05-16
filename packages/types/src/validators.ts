// ============================================================================
// COOLAI VALIDATION HELPERS - PRODUCTION-GRADE
// ============================================================================
// Comprehensive validation utilities with strict null/NaN/undefined checks,
// boundary validation, and input sanitization.
// ============================================================================

import { z } from 'zod';
import type {
  UUID,
  ISO8601DateTime,
  ISODate,
  ISOTime,
  MoneyCents,
  PositiveInteger,
  NonNegativeInteger,
} from './index';

// ============================================================================
// = 1. NULL & UNDEFINED CHECKS ===============================================
// ============================================================================

/**
 * Strictly checks if value is not null and not undefined.
 * @param value - Value to check
 * @returns True if value is neither null nor undefined
 */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Strictly checks if value is null OR undefined.
 * @param value - Value to check
 * @returns True if value is null or undefined
 */
export function isNullOrUndefined<T>(
  value: T | null | undefined
): value is null | undefined {
  return value === null || value === undefined;
}

/**
 * Asserts value is not null or undefined. Throws if check fails.
 * @param value - Value to assert
 * @param message - Custom error message
 * @throws {Error} If value is null or undefined
 */
export function assertIsDefined<T>(
  value: T | null | undefined,
  message?: string
): asserts value is T {
  if (!isDefined(value)) {
    throw new Error(message ?? 'Value must be defined (not null or undefined)');
  }
}

/**
 * Returns a default value if input is null or undefined.
 * @param value - Input value
 * @param defaultValue - Default value if input is null/undefined
 * @returns The value or defaultValue
 */
export function defaultValue<T>(
  value: T | null | undefined,
  defaultValue: T
): T {
  return isDefined(value) ? value : defaultValue;
}

/**
 * Returns a default value if input is null/undefined/empty.
 * @param value - Input value
 * @param defaultValue - Default value if input is null/undefined/empty
 * @returns The value or defaultValue
 */
export function defaultIfEmpty<T>(
  value: T | null | undefined,
  defaultValue: T
): T {
  if (!isDefined(value)) {
    return defaultValue;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return defaultValue;
  }
  if (Array.isArray(value) && value.length === 0) {
    return defaultValue;
  }
  return value;
}

// ============================================================================
// = 2. NUMBER VALIDATION & SANITIZATION ======================================
// ============================================================================

/**
 * Checks if value is a finite number (not NaN, Infinity, or -Infinity).
 * @param value - Value to check
 * @returns True if value is a finite number
 */
export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Checks if value is NaN.
 * @param value - Value to check
 * @returns True if value is NaN
 */
export function isNaN(value: unknown): boolean {
  return typeof value === 'number' && Number.isNaN(value);
}

/**
 * Asserts value is a finite number.
 * @param value - Value to assert
 * @param message - Custom error message
 * @throws {Error} If value is not a finite number
 */
export function assertIsFiniteNumber(
  value: unknown,
  message?: string
): asserts value is number {
  if (!isFiniteNumber(value)) {
    throw new Error(
      message ?? `Value must be a finite number, got ${String(value)}`
    );
  }
}

/**
 * Safely converts a value to a number. Returns null if conversion fails.
 * @param value - Value to convert
 * @returns Number or null
 */
export function safeToNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return isFiniteNumber(value) ? value : null;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isFiniteNumber(parsed) ? parsed : null;
  }
  return null;
}

/**
 * Clamps a number between min and max.
 * @param value - Number to clamp
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Clamped value
 */
export function clampNumber(value: number, min: number, max: number): number {
  assertIsFiniteNumber(value, 'clampNumber: value must be finite');
  assertIsFiniteNumber(min, 'clampNumber: min must be finite');
  assertIsFiniteNumber(max, 'clampNumber: max must be finite');

  if (min > max) {
    throw new Error('clampNumber: min cannot be greater than max');
  }

  return Math.min(Math.max(value, min), max);
}

/**
 * Validates and returns a number within bounds.
 * @param value - Number to validate
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value
 * @param defaultValue - Default if value is invalid
 * @returns Validated number
 */
export function validateNumber(
  value: unknown,
  min: number,
  max: number,
  defaultValue: number
): number {
  const num = safeToNumber(value);
  if (num === null) {
    return defaultValue;
  }
  return clampNumber(num, min, max);
}

/**
 * Validates a positive integer (greater than 0).
 * @param value - Value to validate
 * @returns Branded positive integer or null
 */
export function validatePositiveInteger(
  value: unknown
): PositiveInteger | null {
  const num = safeToNumber(value);
  if (num === null) return null;
  if (!Number.isInteger(num)) return null;
  if (num <= 0) return null;
  return num as PositiveInteger;
}

/**
 * Validates a non-negative integer (0 or greater).
 * @param value - Value to validate
 * @returns Branded non-negative integer or null
 */
export function validateNonNegativeInteger(
  value: unknown
): NonNegativeInteger | null {
  const num = safeToNumber(value);
  if (num === null) return null;
  if (!Number.isInteger(num)) return null;
  if (num < 0) return null;
  return num as NonNegativeInteger;
}

/**
 * Validates money value (in cents).
 * @param value - Value to validate
 * @returns Branded MoneyCents or null
 */
export function validateMoneyCents(value: unknown): MoneyCents | null {
  const num = safeToNumber(value);
  if (num === null) return null;
  if (!Number.isInteger(num)) return null;
  if (num < 0) return null;
  if (num > 1_000_000_000) return null; // $10M max
  return num as MoneyCents;
}

// ============================================================================
// = 3. STRING VALIDATION & SANITIZATION ======================================
// ============================================================================

/**
 * Checks if value is a non-empty string.
 * @param value - Value to check
 * @returns True if value is a non-empty string
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Trims and sanitizes a string, removing dangerous characters.
 * @param value - String to sanitize
 * @param maxLength - Maximum allowed length
 * @returns Sanitized string or null if invalid
 */
export function sanitizeString(
  value: unknown,
  maxLength: number = 10000
): string | null {
  if (!isNonEmptyString(value)) {
    return null;
  }

  let sanitized = value.trim();

  // Remove control characters except newlines and tabs
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Trim to max length
  if (sanitized.length > maxLength) {
    sanitized = sanitized.slice(0, maxLength);
  }

  return sanitized;
}

/**
 * Truncates a string to a maximum length with ellipsis.
 * @param str - String to truncate
 * @param maxLength - Maximum length
 * @param suffix - Suffix to add (default: '...')
 * @returns Truncated string
 */
export function truncateString(
  str: string,
  maxLength: number,
  suffix: string = '...'
): string {
  assertIsNonEmptyString(str, 'truncateString: str must be non-empty');
  assertIsFiniteNumber(maxLength, 'truncateString: maxLength must be finite');

  if (maxLength <= suffix.length) {
    throw new Error('truncateString: maxLength must be greater than suffix length');
  }

  if (str.length <= maxLength) {
    return str;
  }

  return str.slice(0, maxLength - suffix.length) + suffix;
}

/**
 * Asserts value is a non-empty string.
 * @param value - Value to assert
 * @param message - Custom error message
 */
export function assertIsNonEmptyString(
  value: unknown,
  message?: string
): asserts value is string {
  if (!isNonEmptyString(value)) {
    throw new Error(
      message ?? `Value must be a non-empty string, got ${String(value)}`
    );
  }
}

// ============================================================================
// = 4. UUID & DATE VALIDATION ================================================
// ============================================================================

/**
 * Validates a UUID v4 string.
 * @param value - Value to validate
 * @returns Branded UUID or null
 */
export function validateUUID(value: unknown): UUID | null {
  if (!isNonEmptyString(value)) {
    return null;
  }

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  return uuidRegex.test(value) ? (value as UUID) : null;
}

/**
 * Generates a valid UUID v4.
 * @returns New UUID
 */
export function generateUUID(): UUID {
  // Use crypto API if available, otherwise fallback
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID() as UUID;
  }

  // Fallback UUID generation
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  }) as UUID;
}

/**
 * Validates ISO 8601 date-time string.
 * @param value - Value to validate
 * @returns Branded ISO8601DateTime or null
 */
export function validateISO8601DateTime(value: unknown): ISO8601DateTime | null {
  if (!isNonEmptyString(value)) {
    return null;
  }

  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    return date.toISOString() as ISO8601DateTime;
  } catch {
    return null;
  }
}

/**
 * Gets current ISO 8601 date-time.
 * @returns Current date-time
 */
export function nowISO(): ISO8601DateTime {
  return new Date().toISOString() as ISO8601DateTime;
}

/**
 * Validates ISO date (YYYY-MM-DD).
 * @param value - Value to validate
 * @returns Branded ISODate or null
 */
export function validateISODate(value: unknown): ISODate | null {
  if (!isNonEmptyString(value)) {
    return null;
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(value)) {
    return null;
  }

  const date = new Date(value + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');

  const formatted = `${year}-${month}-${day}`;
  return formatted as ISODate;
}

/**
 * Gets today's date as ISODate.
 * @returns Today's date
 */
export function todayISODate(): ISODate {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}` as ISODate;
}

/**
 * Validates ISO time (HH:mm:ss).
 * @param value - Value to validate
 * @returns Branded ISOTime or null
 */
export function validateISOTime(value: unknown): ISOTime | null {
  if (!isNonEmptyString(value)) {
    return null;
  }

  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;
  if (!timeRegex.test(value)) {
    return null;
  }

  return value as ISOTime;
}

// ============================================================================
// = 5. ARRAY VALIDATION ======================================================
// ============================================================================

/**
 * Checks if value is an array with at least one item.
 * @param value - Value to check
 * @returns True if non-empty array
 */
export function isNonEmptyArray<T>(value: unknown): value is T[] {
  return Array.isArray(value) && value.length > 0;
}

/**
 * Validates and sanitizes an array, removing invalid items.
 * @param value - Value to validate
 * @param itemValidator - Function to validate each item
 * @param maxItems - Maximum number of items
 * @returns Sanitized array
 */
export function validateArray<T>(
  value: unknown,
  itemValidator: (item: unknown) => T | null,
  maxItems: number = 1000
): T[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const result: T[] = [];
  for (const item of value) {
    if (result.length >= maxItems) {
      break;
    }
    const validated = itemValidator(item);
    if (validated !== null) {
      result.push(validated);
    }
  }

  return result;
}

/**
 * Removes duplicates from an array.
 * @param arr - Array to deduplicate
 * @returns Deduplicated array
 */
export function deduplicateArray<T>(arr: T[]): T[] {
  return [...new Set(arr)];
}

// ============================================================================
// = 6. OBJECT VALIDATION =====================================================
// ============================================================================

/**
 * Checks if value is a plain object.
 * @param value - Value to check
 * @returns True if plain object
 */
export function isPlainObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    value.constructor === Object
  );
}

/**
 * Safely gets a nested property from an object.
 * @param obj - Object to get property from
 * @param path - Property path (e.g., 'user.name')
 * @param defaultValue - Default value if not found
 * @returns Property value or default
 */
export function safeGet<T>(
  obj: unknown,
  path: string,
  defaultValue: T
): T {
  if (!isPlainObject(obj)) {
    return defaultValue;
  }

  const parts = path.split('.');
  let current: unknown = obj;

  for (const part of parts) {
    if (!isPlainObject(current)) {
      return defaultValue;
    }
    current = current[part];
    if (isNullOrUndefined(current)) {
      return defaultValue;
    }
  }

  return current as T;
}

/**
 * Picks only specified keys from an object.
 * @param obj - Object to pick from
 * @param keys - Keys to pick
 * @returns New object with only specified keys
 */
export function pickObject<T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      result[key] = obj[key];
    }
  }
  return result;
}

/**
 * Omits specified keys from an object.
 * @param obj - Object to omit from
 * @param keys - Keys to omit
 * @returns New object without specified keys
 */
export function omitObject<T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}

// ============================================================================
// = 7. ZOD VALIDATION HELPERS ================================================
// ============================================================================

/**
 * Validates data against a Zod schema and returns a result.
 * @param schema - Zod schema
 * @param data - Data to validate
 * @returns Validation result
 */
export function validateWithZod<T>(
  schema: z.ZodType<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  try {
    const result = schema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error };
    }
    throw error;
  }
}

/**
 * Validates data against a Zod schema and returns data or throws.
 * @param schema - Zod schema
 * @param data - Data to validate
 * @returns Validated data
 * @throws {z.ZodError} If validation fails
 */
export function parseWithZod<T>(
  schema: z.ZodType<T>,
  data: unknown
): T {
  return schema.parse(data);
}

/**
 * Formats Zod errors into a readable object.
 * @param error - Zod error
 * @returns Formatted errors
 */
export function formatZodError(error: z.ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join('.') || '_root';
    if (!errors[path]) {
      errors[path] = [];
    }
    errors[path].push(issue.message);
  }

  return errors;
}

// ============================================================================
// = 8. CONTENT PREVIEW VALIDATION ============================================
// ============================================================================

/**
 * Calculates where to split content for preview.
 * @param content - Full content
 * @param previewPercentage - Percentage to show (0-100)
 * @returns End index for preview
 */
export function calculatePreviewEndIndex(
  content: string,
  previewPercentage: number
): number {
  assertIsNonEmptyString(content, 'calculatePreviewEndIndex: content must be non-empty');
  const pct = clampNumber(previewPercentage, 0, 100);

  const totalLength = content.length;
  const previewLength = Math.floor(totalLength * (pct / 100));

  // Try to end at word boundary
  const breakPoints = ['\n', '. ', '! ', '? ', ' '];
  let endIndex = previewLength;

  for (const point of breakPoints) {
    const idx = content.lastIndexOf(point, previewLength + 20);
    if (idx > Math.floor(previewLength * 0.8)) {
      endIndex = idx + point.length;
      break;
    }
  }

  return Math.min(Math.max(endIndex, 1), content.length);
}

/**
 * Extracts preview content from full content.
 * @param content - Full content
 * @param previewPercentage - Percentage to show (0-100)
 * @returns Preview content and end index
 */
export function extractContentPreview(
  content: string,
  previewPercentage: number = 70
): { preview: string; endIndex: number; hasMore: boolean } {
  const endIndex = calculatePreviewEndIndex(content, previewPercentage);
  const preview = content.slice(0, endIndex);
  const hasMore = endIndex < content.length;

  return { preview, endIndex, hasMore };
}

// ============================================================================
// = 9. INPUT SANITIZATION ====================================================
// ============================================================================

/**
 * Sanitizes user input to prevent XSS.
 * @param input - User input
 * @returns Sanitized string
 */
export function sanitizeInput(input: unknown): string {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitizes an object deeply.
 * @param obj - Object to sanitize
 * @returns Sanitized object
 */
export function sanitizeObjectDeep(obj: unknown): unknown {
  if (typeof obj === 'string') {
    return sanitizeInput(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObjectDeep(item));
  }

  if (isPlainObject(obj)) {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = sanitizeObjectDeep(value);
    }
    return result;
  }

  return obj;
}

// ============================================================================
// = 10. EXPORT ALL ===========================================================
// ============================================================================

export const Validators = {
  isDefined,
  isNullOrUndefined,
  assertIsDefined,
  defaultValue,
  defaultIfEmpty,
  isFiniteNumber,
  isNaN,
  assertIsFiniteNumber,
  safeToNumber,
  clampNumber,
  validateNumber,
  validatePositiveInteger,
  validateNonNegativeInteger,
  validateMoneyCents,
  isNonEmptyString,
  sanitizeString,
  truncateString,
  assertIsNonEmptyString,
  validateUUID,
  generateUUID,
  validateISO8601DateTime,
  nowISO,
  validateISODate,
  todayISODate,
  validateISOTime,
  isNonEmptyArray,
  validateArray,
  deduplicateArray,
  isPlainObject,
  safeGet,
  pickObject,
  omitObject,
  validateWithZod,
  parseWithZod,
  formatZodError,
  calculatePreviewEndIndex,
  extractContentPreview,
  sanitizeInput,
  sanitizeObjectDeep,
};
