import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import {
  FastingSession,
  FastingMode,
  FastingStats,
  FastingSessionStatus,
  generateUUID,
  nowISO,
} from '@coolai/types'
import { calculateFastingStats } from '@coolai/types/helpers'

interface FastingState {
  sessions: FastingSession[]
  currentSession: FastingSession | null
  stats: FastingStats | null
  isLoading: boolean
  error: string | null
  
  // Actions
  startSession: (mode: FastingMode, targetDurationMinutes: number) => void
  endSession: (sessionId: string) => void
  cancelSession: () => void
  refreshStats: () => void
  clearError: () => void
}

export const useFastingStore = create<FastingState>()(
  devtools(
    persist(
      (set, get) => ({
        sessions: [],
        currentSession: null,
        stats: null,
        isLoading: false,
        error: null,

        startSession: (mode: FastingMode, targetDurationMinutes: number) => {
          const newSession: FastingSession = {
            id: generateUUID() as any,
            user_id: 'current-user-id', // 后续替换为真实用户 ID
            mode,
            start_time: nowISO(),
            target_duration_minutes: targetDurationMinutes as any,
            status: FastingSessionStatus.ACTIVE,
            notes: null,
            mood: null,
            weight_kg: null,
            created_at: nowISO(),
            updated_at: nowISO(),
          }

          set((state) => ({
            sessions: [newSession, ...state.sessions],
            currentSession: newSession,
          }))

          // 刷新统计
          get().refreshStats()
        },

        endSession: (sessionId: string) => {
          const now = nowISO()
          set((state) => {
            // 找到会话
            const sessionIndex = state.sessions.findIndex(
              (s) => s.id === sessionId
            )
            if (sessionIndex === -1) return state

            const session = state.sessions[sessionIndex]
            const start = new Date(session.start_time)
            const end = new Date(now)
            const duration = Math.floor((end.getTime() - start.getTime()) / 1000 / 60)

            const updatedSession: FastingSession = {
              ...session,
              end_time: now,
              actual_duration_minutes: duration as any,
              status: FastingSessionStatus.COMPLETED,
              updated_at: now,
            }

            const updatedSessions = [...state.sessions]
            updatedSessions[sessionIndex] = updatedSession

            return {
              sessions: updatedSessions,
              currentSession: null,
            }
          })

          get().refreshStats()
        },

        cancelSession: () => {
          const now = nowISO()
          set((state) => {
            if (!state.currentSession) return state

            const updatedSession: FastingSession = {
              ...state.currentSession,
              end_time: now,
              status: FastingSessionStatus.CANCELLED,
              updated_at: now,
            }

            const updatedSessions = state.sessions.map((s) =>
              s.id === state.currentSession!.id ? updatedSession : s
            )

            return {
              sessions: updatedSessions,
              currentSession: null,
            }
          })

          get().refreshStats()
        },

        refreshStats: () => {
          const { sessions } = get()
          const stats = calculateFastingStats(sessions)
          set({ stats: stats as any })
        },

        clearError: () => set({ error: null }),
      }),
      {
        name: 'coolai-fasting-storage',
      }
    )
  )
)
