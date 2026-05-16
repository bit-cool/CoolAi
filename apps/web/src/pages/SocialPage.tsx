import { Users, MessageCircle, Heart, Share2, Bookmark } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Avatar } from '../components/ui/Avatar'

export function SocialPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-bold text-gray-900">社交广场</h1>
          <p className="mt-2 text-gray-600">
            发现健康生活，分享您的故事，连接志同道合的朋友
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-4">
              <div className="flex gap-4">
                <Avatar src="" alt="User" size="md" />
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="分享您的健康心得..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center mt-4">
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm">图片</Button>
                  <Button variant="ghost" size="sm">视频</Button>
                </div>
                <Button>发布</Button>
              </div>
            </Card>

            <PostCard
              author="健康达人"
              avatar=""
              time="2小时前"
              content="今天完成了第一次16:8断食，感觉精神状态很好！坚持就是胜利 💪"
              likes={128}
              comments={32}
              shares={12}
            />

            <PostCard
              author="健身教练"
              avatar=""
              time="5小时前"
              content="Zone 2 训练的秘密：保持心率在最大心率的60-70%，每次训练45-60分钟，一周3-4次。长期坚持可以显著提升有氧能力和代谢水平。"
              likes={256}
              comments={48}
              shares={89}
              isPremium
              previewContent="Zone 2 训练的秘密：保持心率在最大心率的60-70%，每次训练45-60分钟..."
            />
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                推荐关注
              </h3>
              <div className="space-y-4">
                <CreatorSuggestion
                  name="营养师小红"
                  specialty="低碳水饮食"
                  followers="12.5k"
                />
                <CreatorSuggestion
                  name="健身教练老王"
                  specialty="力量训练"
                  followers="8.3k"
                />
                <CreatorSuggestion
                  name="冥想导师Amy"
                  specialty="正念冥想"
                  followers="15.2k"
                />
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">热门话题</h3>
              <div className="space-y-2">
                <TopicChip tag="#断食" count={1234} />
                <TopicChip tag="#健身" count={2345} />
                <TopicChip tag="#冥想" count={876} />
                <TopicChip tag="#健康饮食" count={1543} />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function PostCard({
  author,
  avatar,
  time,
  content,
  likes,
  comments,
  shares,
  isPremium,
  previewContent,
}: {
  author: string
  avatar: string
  time: string
  content: string
  likes: number
  comments: number
  shares: number
  isPremium?: boolean
  previewContent?: string
}) {
  return (
    <Card className="p-6">
      <div className="flex items-start gap-3 mb-4">
        <Avatar src={avatar} alt={author} size="md" />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">{author}</span>
            {isPremium && (
              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">
                付费
              </span>
            )}
          </div>
          <span className="text-sm text-gray-500">{time}</span>
        </div>
        <Bookmark className="w-5 h-5 text-gray-400 cursor-pointer" />
      </div>

      <p className="text-gray-700 mb-4 whitespace-pre-wrap">
        {previewContent || content}
      </p>

      {isPremium && previewContent && (
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white z-10 h-20" />
          <Button className="w-full mt-4 relative z-20">
            解锁全文 ¥9.9
          </Button>
        </div>
      )}

      <div className="flex items-center gap-6 pt-4 border-t border-gray-100">
        <button className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors">
          <Heart className="w-5 h-5" />
          <span>{likes}</span>
        </button>
        <button className="flex items-center gap-2 text-gray-500 hover:text-blue-500 transition-colors">
          <MessageCircle className="w-5 h-5" />
          <span>{comments}</span>
        </button>
        <button className="flex items-center gap-2 text-gray-500 hover:text-green-500 transition-colors">
          <Share2 className="w-5 h-5" />
          <span>{shares}</span>
        </button>
      </div>
    </Card>
  )
}

function CreatorSuggestion({
  name,
  specialty,
  followers,
}: {
  name: string
  specialty: string
  followers: string
}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar src="" alt={name} size="sm" />
      <div className="flex-1">
        <div className="font-medium text-gray-900">{name}</div>
        <div className="text-xs text-gray-500">{specialty}</div>
      </div>
      <Button variant="outline" size="sm">
        +关注
      </Button>
    </div>
  )
}

function TopicChip({ tag, count }: { tag: string; count: number }) {
  return (
    <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
      <span className="text-blue-600 font-medium">{tag}</span>
      <span className="text-sm text-gray-500">{count} 讨论</span>
    </div>
  )
}
