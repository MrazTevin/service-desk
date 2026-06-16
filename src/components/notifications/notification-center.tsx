"use client"
import { useState } from "react"
import { NOTIFICATIONS, type Notification } from "@/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"
import { AlertTriangle, Bell, UserPlus, RefreshCw, AtSign, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"

const notifConfig: Record<Notification["type"], { icon: React.ElementType; color: string; bg: string }> = {
  sla_breach:    { icon: AlertTriangle, color: "text-red-600",    bg: "bg-red-50" },
  escalation:    { icon: AlertTriangle, color: "text-purple-600", bg: "bg-purple-50" },
  assignment:    { icon: UserPlus,      color: "text-indigo-600", bg: "bg-indigo-50" },
  mention:       { icon: AtSign,        color: "text-sky-600",    bg: "bg-sky-50" },
  status_change: { icon: RefreshCw,     color: "text-emerald-600",bg: "bg-emerald-50" },
}

interface NotificationCenterProps {
  onViewTicket?: (ticketId: string) => void
}

export function NotificationCenter({ onViewTicket }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState(NOTIFICATIONS)
  const [filter, setFilter] = useState<"all" | "unread">("all")

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  const markRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))

  const filtered = filter === "unread" ? notifications.filter(n => !n.read) : notifications
  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <Bell className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
            <p className="text-xs text-slate-500">{unreadCount} unread</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="text-xs" onClick={markAllRead} disabled={unreadCount === 0}>
          Mark all read
        </Button>
      </div>

      <div className="flex items-center gap-2 mb-4">
        {(["all", "unread"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize",
              filter === f ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {f}
            {f === "unread" && unreadCount > 0 && (
              <span className="ml-1.5 bg-white/30 text-white px-1.5 py-0.5 rounded-full text-[10px]">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <CheckCircle2 className="h-8 w-8 mb-2 opacity-30" />
            <p className="text-sm">All caught up!</p>
          </div>
        )}
        {filtered.map(notif => {
          const cfg = notifConfig[notif.type]
          const Icon = cfg.icon
          return (
            <div
              key={notif.id}
              onClick={() => { markRead(notif.id); onViewTicket?.(notif.ticketId) }}
              className={cn(
                "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all hover:shadow-sm",
                notif.read ? "border-slate-100 bg-white" : "border-indigo-100 bg-indigo-50/40"
              )}
            >
              <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", cfg.bg)}>
                <Icon className={cn("h-4 w-4", cfg.color)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("text-xs font-semibold", notif.read ? "text-slate-700" : "text-slate-900")}>{notif.title}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-slate-400 whitespace-nowrap">
                      {formatDistanceToNow(new Date(notif.timestamp), { addSuffix: true })}
                    </span>
                    {!notif.read && <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0" />}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{notif.message}</p>
                <span className="text-[10px] font-mono text-indigo-500 mt-1 inline-block">{notif.ticketId}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
