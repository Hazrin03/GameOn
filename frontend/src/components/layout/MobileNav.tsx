'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Plus, Users, User } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Home', href: '/home', icon: Home },
  { label: 'Find', href: '/matchmaking/find', icon: Search },
  { label: 'Host', href: '/matchmaking/host', icon: Plus },
  { label: 'Friends', href: '/friends', icon: Users },
  { label: 'Profile', href: '/profile', icon: User },
]

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-gray-900 border-t border-gray-800 z-50 pb-safe">
      <div className="flex justify-around items-center h-16">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 text-xs font-medium transition-colors
                ${isActive 
                  ? 'text-primary-400' 
                  : 'text-gray-500 hover:text-gray-300'
                }`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
