import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { ChefHat, Dumbbell, Users, Moon, Brain, Bell, Settings } from 'lucide-react'
import { Avatar } from './ui/Avatar'

export function Layout() {
  const location = useLocation()

  const navItems = [
    { path: '/diet', icon: ChefHat, label: '饮食', shortLabel: '饮食' },
    { path: '/exercise', icon: Dumbbell, label: '运动', shortLabel: '运动' },
    { path: '/social', icon: Users, label: '社交', shortLabel: '社交', isCenter: true },
    { path: '/sleep', icon: Moon, label: '睡眠', shortLabel: '睡眠' },
    { path: '/stress', icon: Brain, label: '压力', shortLabel: '压力' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold text-blue-600">CoolAi</h1>
              <nav className="hidden md:flex items-center gap-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`
                    }
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                <Bell className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                <Settings className="w-5 h-5" />
              </button>
              <Avatar src="" alt="User" size="sm" />
            </div>
          </div>
        </div>
      </header>

      <main className="pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-50">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${
                  isActive
                    ? 'text-blue-600'
                    : item.isCenter
                    ? 'text-blue-600 -mt-6 bg-blue-50 rounded-full px-4 py-3 shadow-lg'
                    : 'text-gray-500'
                }`
              }
            >
              <item.icon className={`w-6 h-6 ${item.isCenter ? 'w-8 h-8' : ''}`} />
              <span className={`text-xs ${item.isCenter ? 'font-semibold' : ''}`}>
                {item.isCenter ? '社交' : item.shortLabel}
              </span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
