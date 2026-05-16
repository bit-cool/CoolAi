import { Brain, Heart, Users, Walk, Coffee } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export function StressPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-bold text-gray-900">压力管理</h1>
          <p className="mt-2 text-gray-600">
            学习科学的减压方法，保持心理健康，享受轻松生活
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StressCard
            icon={Brain}
            title="正念冥想"
            description="通过专注呼吸和身体扫描，达到内心平静"
            duration="10-30分钟"
            color="text-purple-600"
            bgColor="bg-purple-50"
          />
          <StressCard
            icon={Heart}
            title="深呼吸练习"
            description="4-7-8呼吸法，快速缓解焦虑"
            duration="5分钟"
            color="text-blue-600"
            bgColor="bg-blue-50"
          />
          <StressCard
            icon={Users}
            title="社交倾诉"
            description="与朋友或专业人士交流，获得情感支持"
            duration="按需"
            color="text-pink-600"
            bgColor="bg-pink-50"
          />
          <StressCard
            icon={Walk}
            title="散步放松"
            description="户外散步，接触自然，缓解压力"
            duration="20-60分钟"
            color="text-green-600"
            bgColor="bg-green-50"
          />
          <StressCard
            icon={Coffee}
            title="休息放松"
            description="短暂休息，做喜欢的事情，恢复精力"
            duration="15-30分钟"
            color="text-amber-600"
            bgColor="bg-amber-50"
          />
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">压力日志</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700">今日压力水平:</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 hover:border-orange-500 transition-colors"
                    title={`压力等级 ${level}`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              placeholder="记录您的压力来源和应对方式..."
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
            />
            <Button>保存记录</Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">减压资源</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">冥想音频</h3>
              <p className="text-sm text-purple-700 mb-3">
                专业的冥想引导音频，帮助您快速放松
              </p>
              <Button variant="outline" size="sm">
                开始冥想
              </Button>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">呼吸训练</h3>
              <p className="text-sm text-blue-700 mb-3">
                互动式呼吸练习，缓解紧张和焦虑
              </p>
              <Button variant="outline" size="sm">
                开始练习
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

function StressCard({
  icon: Icon,
  title,
  description,
  duration,
  color,
  bgColor,
}: {
  icon: React.ElementType
  title: string
  description: string
  duration: string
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
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">时长: {duration}</span>
        <Button variant="outline" size="sm">
          开始
        </Button>
      </div>
    </Card>
  )
}
