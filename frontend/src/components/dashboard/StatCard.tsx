import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: string
}

export function StatCard({ label, value, icon: Icon, trend }: StatCardProps) {
  return (
    <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl flex items-center gap-4">
      <div className="p-3 bg-primary-900/20 rounded-lg text-primary-400">
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-gray-400">{label}</p>
        <h4 className="text-2xl font-bold text-white">{value}</h4>
        {trend && <span className="text-xs text-green-400">{trend}</span>}
      </div>
    </div>
  )
}
