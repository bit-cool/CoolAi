import { Dumbbell, Heart, Zap, Timer, TrendingUp } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export function ExercisePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-bold text-gray-900">运动健身</h1>
          <p className="mt-2 text-gray-600">
            记录训练，追踪进度，达到您的健身目标
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <WorkoutCard
            icon={Dumbbell}
            title="力量训练"
            description="抗阻训练，增肌塑形"
            color="text-blue-600"
            bgColor="bg-blue-50"
          />
          <WorkoutCard
            icon={Heart}
            title="Zone 2 训练"
            description="低强度有氧，提升代谢"
            color="text-green-600"
            bgColor="bg-green-50"
          />
          <WorkoutCard
            icon={Zap}
            title="HIIT"
            description="高强度间歇，燃脂高效"
            color="text-orange-600"
            bgColor="bg-orange-50"
          />
          <WorkoutCard
            icon={Timer}
            title="耐力训练"
            description="提升心肺功能"
            color="text-purple-600"
            bgColor="bg-purple-50"
          />
          <WorkoutCard
            icon={TrendingUp}
            title="恢复训练"
            description="放松肌肉，防止损伤"
            color="text-teal-600"
            bgColor="bg-teal-50"
          />
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">最近训练</h2>
          <p className="text-gray-500 text-center py-8">
            暂无训练记录，开始您的第一次训练吧！
          </p>
          <Button className="w-full">记录训练</Button>
        </Card>
      </div>
    </div>
  )
}

function WorkoutCard({
  icon: Icon,
  title,
  description,
  color,
  bgColor,
}: {
  icon: React.ElementType
  title: string
  description: string
  color: string
  bgColor: string
}) {
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center mb-4`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm mb-4">{description}</p>
      <Button variant="outline" className="w-full">
        开始训练
      </Button>
    </Card>
  )
}
