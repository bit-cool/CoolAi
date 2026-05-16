import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DietPage } from './pages/DietPage'
import { ExercisePage } from './pages/ExercisePage'
import { SocialPage } from './pages/SocialPage'
import { SleepPage } from './pages/SleepPage'
import { StressPage } from './pages/StressPage'
import { AuthPage } from './pages/AuthPage'
import { useAuth } from './hooks/useAuth'
import { AuthProvider } from './contexts/AuthContext'

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!isAuthenticated && location.pathname !== '/auth') {
    return <Navigate to="/auth" replace />
  }

  if (isAuthenticated && location.pathname === '/auth') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/diet" replace />} />
          <Route path="/diet" element={<DietPage />} />
          <Route path="/exercise" element={<ExercisePage />} />
          <Route path="/social" element={<SocialPage />} />
          <Route path="/sleep" element={<SleepPage />} />
          <Route path="/stress" element={<StressPage />} />
        </Route>
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
