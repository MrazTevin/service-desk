import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UserAvatar } from "@/components/shared/user-avatar"
import { TICKETS, USERS } from "@/lib/mock-data"
import { formatDistanceToNow } from "date-fns"
import { AlertTriangle, UserPlus, RefreshCw, MessageSquare, CheckCircle, ArrowUpCircle, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

const eventIcons: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  created:          { icon: Clock,          color: "text-slate-500",  bg: "bg-slate-100" },
  assigned:         { icon: UserPlus,       color: "text-indigo-600", bg: "bg-indigo-50" },
  reassigned:       { icon: UserPlus,       color: "text-indigo-600", bg: "bg-indigo-50" },
  status_changed:   { icon: RefreshCw,      color: "text-sky-600",    bg: "bg-sky-50" },
  priority_changed: { icon: ArrowUpCircle,  color: "text-amber-600",  bg: "bg-amber-50" },
  comment:          { icon: MessageSquare,  color: "text-violet-600", bg: "bg-violet-50" },
  escalated:        { icon: AlertTriangle,  color: "text-red-600",    bg: "bg-red-50" },
  sla_breach:       { icon: AlertTriangle,  color: "text-red-600",    bg: "bg-red-50" },
  resolved:         { icon: CheckCircle,    color: "text-emerald-600",bg: "bg-emerald-50" },
}

export function ActivityFeed() {
  // Flatten all activity events across tickets, sort by time desc
  const allEvents = TICKETS.flatMap(t =>
    t.activity.map(a => ({ ...a, ticketId: t.id, ticketTitle: t.title }))
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 12)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <p className="text-xs text-slate-400">Live ticket feed</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-50">
          {allEvents.map((event, i) => {
            const cfg = eventIcons[event.type] ?? eventIcons.created
            const Icon = cfg.icon
            const user = USERS.find(u => u.id === event.userId)
            const isHighlight = event.type === "escalated" || event.type === "sla_breach"

            return (
              <div key={event.id} className={cn("flex items-start gap-3 px-5 py-3 hover:bg-slate-50/60 transition-colors", isHighlight && "bg-red-50/40")}>
                {/* Timeline line */}
                <div className="flex flex-col items-center shrink-0 mt-0.5">
                  <div className={cn("h-7 w-7 rounded-full flex items-center justify-center", cfg.bg)}>
                    <Icon className={cn("h-3.5 w-3.5", cfg.color)} />
                  </div>
                  {i < allEvents.length - 1 && <div className="w-px h-full min-h-[12px] bg-slate-100 mt-1" />}
                </div>
                <div className="flex-1 min-w-0 pb-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={cn("text-xs font-medium", isHighlight ? "text-red-700" : "text-slate-800")}>
                        {event.description}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        <span className="font-medium text-indigo-600">{event.ticketId}</span>
                        {" · "}{event.ticketTitle}
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                      {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                  {user && (
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <UserAvatar userId={user.id} size="sm" showTooltip={false} />
                      <span className="text-[11px] text-slate-500">{user.name}</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
