"use client"
import { KPICards } from "./kpi-cards"
import { TicketTrendChart, CategoryChart } from "./charts"
import { ActivityFeed } from "./activity-feed"
import { TICKETS, USERS } from "@/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UserAvatar } from "@/components/shared/user-avatar"
import { StatusBadge, PriorityBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { formatDistanceToNow } from "date-fns"
import { ArrowRight, Flame } from "lucide-react"
import { cn } from "@/lib/utils"

export function DashboardView({ onNavigateToInbox }: { onNavigateToInbox: () => void }) {
  const { user } = useAuth()

  // Agents see only their assigned tickets in the critical section
  const myTickets = user?.role === "agent"
    ? TICKETS.filter(t => t.assignees.includes(user.id))
    : TICKETS

  const criticalTickets = myTickets.filter(t => t.priority === "critical" || t.escalated).slice(0, 3)

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <KPICards />

      {/* Critical alerts */}
      {criticalTickets.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-red-500" />
              Needs Immediate Attention
            </p>
            <Button variant="ghost" size="sm" className="text-xs gap-1" onClick={onNavigateToInbox}>
              View all <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {criticalTickets.map(ticket => (
              <div
                key={ticket.id}
                onClick={onNavigateToInbox}
                className="p-3.5 rounded-xl border border-red-100 bg-red-50/50 hover:bg-red-50 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono text-red-400">{ticket.id}</span>
                  <PriorityBadge priority={ticket.priority} />
                </div>
                <p className="text-xs font-semibold text-slate-800 line-clamp-2 mb-2">{ticket.title}</p>
                <div className="flex items-center justify-between">
                  <StatusBadge status={ticket.status} />
                  <span className="text-[10px] text-slate-400">
                    {formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TicketTrendChart />
        <CategoryChart />
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top agents */}
        <Card>
          <CardHeader>
            <CardTitle>Top Agents</CardTitle>
            <p className="text-xs text-slate-400">By tickets resolved this week</p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {USERS.filter(u => u.role === "agent").map((user, i) => {
                const resolved = TICKETS.filter(t => t.assignees.includes(user.id) && t.status === "resolved").length
                const total = TICKETS.filter(t => t.assignees.includes(user.id)).length
                const pct = total > 0 ? Math.round((resolved / total) * 100) : 0
                return (
                  <div key={user.id} className="flex items-center gap-3 px-5 py-3">
                    <span className={cn("text-[11px] font-bold w-4 shrink-0", i === 0 ? "text-amber-500" : i === 1 ? "text-slate-400" : "text-amber-700/60")}>
                      #{i + 1}
                    </span>
                    <UserAvatar userId={user.id} size="sm" showStatus colorIndex={i} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800">{user.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0">{resolved} resolved</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Activity feed */}
        <div className="lg:col-span-2">
          <ActivityFeed />
        </div>
      </div>
    </div>
  )
}
