import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Utensils,
  Trophy,
  Calendar,
  BarChart3,
} from 'lucide-react'
import { FastingMode, FASTING_MODES } from '@coolai/types'
import {
  formatDuration,
  calculateFastingProgress,
  getFastingDuration,
} from '@coolai/types/helpers'
import { useFastingStore } from '../store/fastingStore'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Progress } from '../components/ui/Progress'
import { Tabs, TabsList, TabsTrigger } from '../components/ui/Tabs'

// 断食计时器组件
export function FastingTimer() {
  const {
    currentSession,
    startSession,
    endSession,
    isActive,
  } = useFastingStore()

  const [selectedMode, setSelectedMode] = useState<FastingMode>('16:8')
  const [customHours, setCustomHours] = useState<string>('16')
  const [elapsedTime, setElapsedTime] = useState(0)

  // 计算进度
  const progress = useMemo(() => {
    if (!currentSession) return 0
    const duration = getFastingDuration(selectedMode)
    const elapsed = elapsedTime
    return Math.min(100, Math.max(0, (elapsed / (duration * 60)) * 100))
  }, [currentSession, elapsedTime, selectedMode])

  // 计时器
  useEffect(() => {
    let intervalId: NodeJS.Timeout
    if (isActive) {
      intervalId = setInterval(() => {
        if (currentSession) {
          const now = new Date()
          const start = new Date(currentSession.start_time)
          const elapsed = Math.floor((now.getTime() - start.getTime()) / 1000)
          setElapsedTime(elapsed)
        }
      }, 1000)
    }
    return () => clearInterval(intervalId)
  }, [isActive, currentSession])

  // 格式化显示时间
  const formatTime = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // 计算剩余时间
  const calculateRemaining = () => {
    const duration = getFastingDuration(selectedMode)
    const remaining = duration * 60 - elapsedTime
    if (remaining <= 0) return '00:00:00'
    return formatTime(remaining)
  }

  // 开始断食
  const handleStart = useCallback(() => {
    let duration = getFastingDuration(selectedMode)
    if (selectedMode === 'custom') {
      duration = parseInt(customHours) * 60
    }
    startSession(selectedMode, duration)
  }, [selectedMode, customHours, startSession])

  // 结束断食
  const handleEnd = useCallback(() => {
    if (currentSession) {
      endSession(currentSession.id)
    }
  }, [currentSession, endSession])

  // 断食模式卡片
  const ModeCard = ({
    mode,
    label,
    hours,
    description,
  }: {
    mode: FastingMode
    label: string
    hours: number
    description: string
  }) => (
    <button
      key={mode}
      onClick={() => setSelectedMode(mode)}
      className={`p-4 rounded-xl border-2 text-left transition-all ${
        selectedMode === mode
          ? 'border-blue-600 bg-blue-50'
          : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900">{label}</h3>
        <span className="text-sm font-bold text-blue-600">{hours}小时</span>
      </div>
      <p className="text-sm text-gray-600">{description}</p>
    </button>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* 标题 */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">断食计时器</h1>
        <p className="text-gray-600">选择模式，开始您的健康断食之旅</p>
      </div>

      {/* 模式选择 */}
      {!isActive && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">选择断食模式</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {Object.entries(FASTING_MODES).map(([mode, config]) => (
              <ModeCard
                key={mode}
                mode={mode as FastingMode}
                label={config.label}
                hours={config.fastingHours}
                description={config.description || ''}
              />
            ))}
          </div>

          {/* 自定义模式 */}
          {selectedMode === 'custom' && (
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                自定义断食时长 (小时)
              </label>
              <input
                type="number"
                min="1"
                max="48"
                value={customHours}
                onChange={(e) => setCustomHours(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <Button
            size="lg"
            onClick={handleStart}
            className="w-full"
          >
            <Play className="w-5 h-5 mr-2" />
            开始断食
          </Button>
        </Card>
      )}

      {/* 活跃的断食会话 */}
      {isActive && currentSession && (
        <Card className="p-8">
          <div className="space-y-8">
            {/* 计时器显示 */}
            <div className="text-center">
              <div className="relative inline-block">
                <svg className="w-64 h-64" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${progress * 2.83} 283`}
                    transform="rotate(-90 50 50)"
                    initial={{ strokeDasharray: '0 283' }}
                    animate={{ strokeDasharray: `${progress * 2.83} 283` }}
                    transition={{ duration: 1 }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-5xl font-bold text-gray-900">
                    {formatTime(elapsedTime)}
                  </div>
                  <div className="text-sm text-gray-500 mt-2">
                    {progress >= 100 ? '断食完成!' : '进行中...'}
                  </div>
                </div>
              </div>
            </div>

            {/* 进度条 */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">进度</span>
                <span className="font-medium text-gray-900">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-3" />
            </div>

            {/* 统计信息 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-4 text-center">
                <Clock className="w-6 h-6 mx-auto text-blue-600 mb-2" />
                <div className="text-sm text-gray-500">已断食</div>
                <div className="text-lg font-bold text-gray-900">
                  {formatDuration(Math.floor(elapsedTime / 60))}
                </div>
              </Card>
              <Card className="p-4 text-center">
                <Utensils className="w-6 h-6 mx-auto text-green-600 mb-2" />
                <div className="text-sm text-gray-500">剩余时间</div>
                <div className="text-lg font-bold text-gray-900">
                  {calculateRemaining()}
                </div>
              </Card>
              <Card className="p-4 text-center">
                <Trophy className="w-6 h-6 mx-auto text-yellow-600 mb-2" />
                <div className="text-sm text-gray-500">模式</div>
                <div className="text-lg font-bold text-gray-900">
                  {FASTING_MODES[currentSession.mode].label}
                </div>
              </Card>
              <Card className="p-4 text-center">
                <Calendar className="w-6 h-6 mx-auto text-purple-600 mb-2" />
                <div className="text-sm text-gray-500">开始时间</div>
                <div className="text-lg font-bold text-gray-900">
                  {new Date(currentSession.start_time).toLocaleTimeString()}
                </div>
              </Card>
            </div>

            {/* 控制按钮 */}
            <div className="flex gap-4 justify-center">
              {progress >= 100 ? (
                <Button
                  size="lg"
                  variant="default"
                  onClick={handleEnd}
                  className="min-w-[200px]"
                >
                  <Utensils className="w-5 h-5 mr-2" />
                  开饭啦！
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="destructive"
                  onClick={handleEnd}
                  className="min-w-[200px]"
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  结束断食
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* 历史和统计 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FastingHistory />
        <FastingStatistics />
      </div>
    </div>
  )
}

// 断食历史组件
function FastingHistory() {
  const { sessions } = useFastingStore()
  const recentSessions = sessions.slice(0, 5)

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-gray-600" />
        最近断食记录
      </h2>
      <div className="space-y-3">
        {recentSessions.map((session) => (
          <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900">
                {FASTING_MODES[session.mode].label}
              </div>
              <div className="text-sm text-gray-500">
                {new Date(session.start_time).toLocaleDateString()}
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-gray-900">
                {session.actual_duration_minutes
                  ? formatDuration(session.actual_duration_minutes)
                  : '-'}
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${
                session.status === 'completed'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {session.status === 'completed' ? '完成' : '取消'}
              </span>
            </div>
          </div>
        ))}
        {sessions.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            还没有断食记录，开始您的第一次断食吧！
          </div>
        )}
      </div>
    </Card>
  )
}

// 断食统计组件
function FastingStatistics() {
  const { stats } = useFastingStore()

  if (!stats) {
    return null
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-gray-600" />
        断食统计
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            {stats.streak_days}
          </div>
          <div className="text-sm text-blue-700">连续天数</div>
        </div>
        <div className="p-4 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">
            {stats.completed_sessions}
          </div>
          <div className="text-sm text-green-700">完成次数</div>
        </div>
        <div className="p-4 bg-yellow-50 rounded-lg">
          <div className="text-2xl font-bold text-yellow-600">
            {Math.round(stats.completion_rate)}%
          </div>
          <div className="text-sm text-yellow-700">完成率</div>
        </div>
        <div className="p-4 bg-purple-50 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">
            {stats.total_fasting_hours.toFixed(1)}
          </div>
          <div className="text-sm text-purple-700">总时长(小时)</div>
        </div>
      </div>
    </Card>
  )
}
