import { FastingTimer } from '../components/FastingTimer'
import { MealLogger } from '../components/MealLogger'
import { NutritionSummary } from '../components/NutritionSummary'

export function DietPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-bold text-gray-900">饮食管理</h1>
          <p className="mt-2 text-gray-600">
            管理您的饮食计划，跟踪营养摄入，实现健康目标
          </p>
        </div>
        
        <FastingTimer />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <MealLogger />
          <NutritionSummary />
        </div>
      </div>
    </div>
  )
}
