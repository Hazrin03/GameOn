'use client'

import { ListChecks } from 'lucide-react'

interface MissionWidgetProps {
  onClick: () => void
  completed: boolean
}

export function MissionWidget({ onClick, completed }: MissionWidgetProps) {
  return (
    <button
      onClick={onClick}
      className={`fixed bottom-8 right-8 p-4 rounded-full shadow-xl transition-transform hover:scale-110 flex items-center justify-center
        ${completed ? 'bg-green-600 hover:bg-green-700' : 'bg-primary-600 hover:bg-primary-700'}
      `}
      title="View Welcome Mission"
    >
      <ListChecks size={24} className="text-white" />
      {!completed && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
      )}
    </button>
  )
}
