import { generateUUID, nowISO, UUID, User, FastingSession } from '@coolai/types'

export function createMockUser(overrides: Partial<User> = {}): User {
  return {
    id: generateUUID(),
    email: `test-${Math.random()}@coolai.app`,
    username: `testuser${Math.floor(Math.random() * 1000)}`,
    displayName: `Test User ${Math.floor(Math.random() * 100)}`,
    avatarUrl: null,
    bio: null,
    role: 'user',
    emailVerified: true,
    isActive: true,
    createdAt: nowISO(),
    updatedAt: nowISO(),
    lastLoginAt: null,
    ...overrides,
  }
}

export function createMockFastingSession(overrides: Partial<FastingSession> = {}): FastingSession {
  return {
    id: generateUUID(),
    userId: generateUUID(),
    mode: '16:8',
    startTime: nowISO(),
    endTime: null,
    targetDurationMinutes: 960,
    actualDurationMinutes: null,
    status: 'active',
    notes: null,
    mood: null,
    weightKg: null,
    createdAt: nowISO(),
    updatedAt: nowISO(),
    ...overrides,
  }
}

export function createMockResponse<T>(data: T) {
  return {
    success: true,
    data,
    meta: null,
  }
}

export function createMockPaginatedResponse<T>(items: T[], total: number = items.length) {
  return {
    success: true,
    data: {
      items,
      total,
      page: 1,
      pageSize: 20,
      totalPages: Math.ceil(total / 20),
      hasNext: false,
      hasPrev: false,
    },
    meta: null,
  }
}

export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
