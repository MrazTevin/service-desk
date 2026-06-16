"use client"
import { Bell, Search, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/shared/user-avatar"
import { NOTIFICATIONS, type User, USERS } from "@/lib/mock-data"

interface TopBarProps {
  title: string
  subtitle?: string
  onNewTicket?: () => void
  onNotifications?: () => void
  currentUser?: User | null
}

const roleColors: Record<string, string> = {
  admin:    "bg-indigo-100 text-indigo-700",
  agent:    "bg-sky-100 text-sky-700",
  reviewer: "bg-amber-100 text-amber-700",
  viewer:   "bg-slate-100 text-slate-600",
}

export function TopBar({ title, subtitle, onNewTicket, onNotifications, currentUser }: TopBarProps) {
  const unread = NOTIFICATIONS.filter(n => !n.read).length
  const userIndex = currentUser ? USERS.findIndex(u => u.id === currentUser.id) : 0

  return (
    <header className="h-14 flex items-center justify-between px-6 bg-white border-b border-slate-100 shrink-0">
      <div>
        <h1 className="text-sm font-semibold text-slate-900">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search tickets..."
            className="h-8 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
          />
        </div>

        <Button variant="ghost" size="icon-sm" className="relative" onClick={onNotifications}>
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
              {unread}
            </span>
          )}
        </Button>

        {onNewTicket && (
          <Button size="sm" onClick={onNewTicket} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            New Ticket
          </Button>
        )}

        {/* Current user chip */}
        {currentUser && (
          <div className="flex items-center gap-2 pl-3 border-l border-slate-100">
            <UserAvatar userId={currentUser.id} size="sm" showStatus showTooltip={false} colorIndex={userIndex} />
            <div className="hidden lg:block">
              <p className="text-xs font-semibold text-slate-800 leading-none">{currentUser.name}</p>
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize ${roleColors[currentUser.role]}`}>
                {currentUser.role}
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
