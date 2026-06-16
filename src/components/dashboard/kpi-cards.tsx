import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

interface KPICardProps {
  title: string
  value: number
  change: number
  changeLabel: string
  icon: React.ReactNode
  color: string
  bgColor: string
}

function KPICard({ title, value, change, changeLabel, icon, color, bgColor }: KPICardProps) {
  const isUp = change > 0
  const isFlat = change === 0
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
          </div>
          <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", bgColor)}>
            <div className={color}>{icon}</div>
          </div>
        </div>
        <div className="flex items-center gap-1 mt-3">
          {isFlat ? (
            <Minus className="h-3 w-3 text-slate-400" />
          ) : isUp ? (
            <TrendingUp className="h-3 w-3 text-emerald-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-500" />
          )}
          <span className={cn("text-xs font-medium", isFlat ? "text-slate-400" : isUp ? "text-emerald-600" : "text-red-600")}>
            {isFlat ? "No change" : `${Math.abs(change)}% ${isUp ? "up" : "down"}`}
          </span>
          <span className="text-xs text-slate-400">{changeLabel}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export function KPICards() {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <KPICard title="Open Tickets" value={24} change={12} changeLabel="vs last week" icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>} color="text-indigo-600" bgColor="bg-indigo-50" />
      <KPICard title="Pending" value={11} change={-5} changeLabel="vs last week" icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} color="text-amber-600" bgColor="bg-amber-50" />
      <KPICard title="Resolved" value={87} change={18} changeLabel="vs last week" icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} color="text-emerald-600" bgColor="bg-emerald-50" />
      <KPICard title="Overdue" value={4} change={-25} changeLabel="vs last week" icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>} color="text-red-600" bgColor="bg-red-50" />
    </div>
  )
}
