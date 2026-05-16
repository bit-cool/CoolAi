import { Moon, BookOpen, Clock, Info } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export function SleepPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-bold text-gray-900">睡眠管理</h1>
          <p className="mt-2 text-gray-600">
            了解睡眠科学，改善睡眠质量，迎接美好的一天
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Moon className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">睡眠追踪</h2>
                  <p className="text-gray-600">记录您的睡眠时间，分析睡眠质量</p>
                </div>
              </div>
              <Button className="w-full" size="lg">
                开始睡眠
              </Button>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">睡眠知识</h2>
              <div className="space-y-4">
                <ArticleCard
                  title="如何提高睡眠质量"
                  excerpt="良好的睡眠习惯可以显著改善您的睡眠质量..."
                  readTime="5分钟"
                  category="睡眠技巧"
                />
                <ArticleCard
                  title="褪黑素与睡眠"
                  excerpt="了解褪黑素如何调节您的睡眠周期..."
                  readTime="8分钟"
                  category="科学知识"
                />
                <ArticleCard
                  title="创造理想的睡眠环境"
                  excerpt="光线、声音、温度都会影响您的睡眠..."
                  readTime="6分钟"
                  category="环境优化"
                />
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">睡眠小贴士</h3>
              <ul className="space-y-3">
                <TipItem text="保持规律的作息时间" />
                <TipItem text="睡前避免咖啡因和电子设备" />
                <TipItem text="保持卧室凉爽、黑暗、安静" />
                <TipItem text="白天适量运动，但避免睡前剧烈运动" />
                <TipItem text="睡前2小时避免大餐" />
              </ul>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">睡眠目标</h3>
              <div className="text-center py-4">
                <div className="text-4xl font-bold text-indigo-600 mb-2">8</div>
                <div className="text-gray-600">小时目标</div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">本周平均</span>
                  <span className="font-medium">7.2 小时</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">完成率</span>
                  <span className="font-medium text-green-600">85%</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function ArticleCard({
  title,
  excerpt,
  readTime,
  category,
}: {
  title: string
  excerpt: string
  readTime: string
  category: string
}) {
  return (
    <div className="flex gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
      <div className="w-20 h-20 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
        <BookOpen className="w-8 h-8 text-indigo-600" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
            {category}
          </span>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {readTime}
          </span>
        </div>
        <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-sm text-gray-600 line-clamp-2">{excerpt}</p>
      </div>
    </div>
  )
}

function TipItem({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2">
      <Info className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
      <span className="text-sm text-gray-700">{text}</span>
    </li>
  )
}
