"use client"
import { useState } from "react"
import { USERS, TICKETS } from "@/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/shared/user-avatar"
import { StatusBadge, PriorityBadge } from "@/components/shared/status-badge"
import { useAuth } from "@/lib/auth-context"
import { formatDistanceToNow } from "date-fns"
import { Ticket, Users, Clock, TrendingUp, ChevronRight, ChevronUp, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"

interface TechnicianDashboardProps {
  onViewTicket?: (ticketId: string) => void
}

const QUEUE_PREVIEW = 5

export function TechnicianDashboard({ onViewTicket }: TechnicianDashboardProps) {
  const { user } = useAuth()
  const [availability, setAvailability] = useState<Record<string, boolean>>({
    u1: true, u2: true, u3: false, u4: true, u5: false, u6: true,
  })
  const [queueExpanded, setQueueExpanded] = useState(false)

  const queuedTickets = TICKETS
    .filter(t => t.status !== "resolved" && t.queuePosition)
    .sort((a, b) => (a.queuePosition ?? 99) - (b.queuePosition ?? 99))

  const visibleTickets = queueExpanded ? queuedTickets : queuedTickets.slice(0, QUEUE_PREVIEW)
  const hasMore = queuedTickets.length > QUEUE_PREVIEW

  // Agents only toggle their own availability
  const canToggle = (userId: string) => user?.role === "admin" || user?.id === userId

  return (
    <div className="p-6 space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Online Agents",   value: Object.values(availability).filter(Boolean).length, icon: Users,      color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Active Tickets",  value: TICKETS.filter(t => t.status !== "resolved").length, icon: Ticket,     color: "text-indigo-600",  bg: "bg-indigo-50" },
          { label: "Avg Response",    value: "18m",  icon: Clock,       color: "text-sky-600",     bg: "bg-sky-50" },
          { label: "Resolution Rate", value: "87%",  icon: TrendingUp,  color: "text-violet-600",  bg: "bg-violet-50" },
        ].map(stat => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shrink-0", stat.bg)}>
                  <Icon className={cn("h-5 w-5", stat.color)} />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent availability */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Agent Availability</CardTitle>
            <p className="text-xs text-slate-400">
              {user?.role === "admin" ? "Toggle any agent's status" : "Toggle your availability"}
            </p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {USERS.map((u, i) => {
                const isAvailable = availability[u.id] ?? false
                const userTickets = TICKETS.filter(t => t.assignees.includes(u.id) && t.status !== "resolved")
                const isMe = user?.id === u.id
                return (
                  <div key={u.id} className={cn("flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors", isMe && "bg-indigo-50/40")}>
                    <UserAvatar userId={u.id} size="md" showStatus colorIndex={i} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold text-slate-800">{u.name}</p>
                        {isMe && <span className="text-[9px] bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full font-medium">You</span>}
                      </div>
                      <p className="text-[11px] text-slate-400 capitalize">{u.role} · {userTickets.length} active</p>
                    </div>
                    <Switch
                      checked={isAvailable}
                      onCheckedChange={v => canToggle(u.id) && setAvailability(prev => ({ ...prev, [u.id]: v }))}
                      disabled={!canToggle(u.id)}
                    />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Queue table */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Ticket Queue</CardTitle>
              <p className="text-xs text-slate-400">
                {queuedTickets.length} active tickets · position-based priority
              </p>
            </div>
            {hasMore && (
              <Button
                variant="outline"
                size="sm"
                className="text-xs gap-1.5"
                onClick={() => setQueueExpanded(v => !v)}
              >
                {queueExpanded ? (
                  <><ChevronUp className="h-3.5 w-3.5" />Show less</>
                ) : (
                  <><ChevronRight className="h-3.5 w-3.5" />View all {queuedTickets.length}</>
                )}
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    <th className="text-left px-5 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">#</th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Ticket</th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Assignees</th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Updated</th>
                    <th className="px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {visibleTickets.map(ticket => (
                    <tr
                      key={ticket.id}
                      className="hover:bg-slate-50 transition-colors group cursor-pointer"
                      onClick={() => onViewTicket?.(ticket.id)}
                    >
                      <td className="px-5 py-3">
                        <span className={cn(
                          "h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold",
                          ticket.queuePosition === 1 ? "bg-red-100 text-red-700" :
                          ticket.queuePosition === 2 ? "bg-orange-100 text-orange-700" :
                          ticket.queuePosition === 3 ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"
                        )}>
                          {ticket.queuePosition}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-slate-800 truncate max-w-[180px]">{ticket.title}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{ticket.id}</p>
                      </td>
                      <td className="px-3 py-3"><PriorityBadge priority={ticket.priority} /></td>
                      <td className="px-3 py-3"><StatusBadge status={ticket.status} /></td>
                      <td className="px-3 py-3">
                        <div className="flex -space-x-1.5">
                          {ticket.assignees.slice(0, 3).map((id, i) => (
                            <div key={id} className="ring-2 ring-white rounded-full">
                              <UserAvatar userId={id} size="sm" colorIndex={i} />
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-slate-400 text-[11px]">
                        {formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}
                      </td>
                      <td className="px-3 py-3">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={e => { e.stopPropagation(); onViewTicket?.(ticket.id) }}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Expand/collapse footer */}
            {hasMore && (
              <div className="border-t border-slate-100 px-5 py-3 flex items-center justify-between">
                <p className="text-xs text-slate-400">
                  {queueExpanded
                    ? `Showing all ${queuedTickets.length} tickets`
                    : `Showing ${QUEUE_PREVIEW} of ${queuedTickets.length} tickets`}
                </p>
                <button
                  onClick={() => setQueueExpanded(v => !v)}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                >
                  {queueExpanded ? <><ChevronUp className="h-3.5 w-3.5" />Collapse</> : <><ChevronRight className="h-3.5 w-3.5" />Show {queuedTickets.length - QUEUE_PREVIEW} more</>}
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
