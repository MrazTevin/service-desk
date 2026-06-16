"use client"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Inbox, Users, Settings, ShieldCheck, Bell, ChevronRight, Zap, LogOut } from "lucide-react"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useAuth } from "@/lib/auth-context"
import { canAccess } from "@/lib/auth"
import { USERS } from "@/lib/mock-data"

interface SidebarProps {
  activeView: string
  onNavigate: (view: string) => void
  unreadCount: number
}

const navItems = [
  { id: "dashboard",   label: "Dashboard",   icon: LayoutDashboard },
  { id: "inbox",       label: "Inbox",       icon: Inbox, badge: 4 },
  { id: "technician",  label: "Technicians", icon: Users },
  { id: "admin",       label: "Admin",       icon: ShieldCheck },
]

const roleColors: Record<string, string> = {
  admin:    "bg-indigo-100 text-indigo-700",
  agent:    "bg-sky-100 text-sky-700",
  reviewer: "bg-amber-100 text-amber-700",
  viewer:   "bg-slate-100 text-slate-600",
}

export function Sidebar({ activeView, onNavigate, unreadCount }: SidebarProps) {
  const { user, logout } = useAuth()
  const userIndex = user ? USERS.findIndex(u => u.id === user.id) : 0

  return (
    <aside className="w-[220px] shrink-0 flex flex-col bg-white border-r border-slate-100 h-screen">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-100">
        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <span className="font-bold text-slate-900 text-sm tracking-tight">WorkFlex</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">Main Menu</p>
        {navItems.map(item => {
          const Icon = item.icon
          const isActive = activeView === item.id
          const hasAccess = user ? canAccess(user.role, item.id) : false
          if (!hasAccess) return null
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group",
                isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600")} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="h-5 min-w-5 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
              {isActive && <ChevronRight className="h-3 w-3 text-indigo-400" />}
            </button>
          )
        })}

        <div className="pt-4">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">System</p>
          <button
            onClick={() => onNavigate("notifications")}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group",
              activeView === "notifications" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <Bell className={cn("h-4 w-4 shrink-0", activeView === "notifications" ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600")} />
            <span className="flex-1 text-left">Notifications</span>
            {unreadCount > 0 && (
              <span className="h-5 min-w-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {user && canAccess(user.role, "settings") && (
            <button
              onClick={() => onNavigate("settings")}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors group"
            >
              <Settings className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-600" />
              <span>Settings</span>
            </button>
          )}
        </div>
      </nav>

      {/* Current user */}
      {user && (
        <div className="px-3 py-4 border-t border-slate-100 space-y-1">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
            <UserAvatar userId={user.id} size="sm" showStatus showTooltip={false} colorIndex={userIndex} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">{user.name}</p>
              <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize", roleColors[user.role])}>
                {user.role}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors group"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0 group-hover:text-red-500" />
            Sign out
          </button>
        </div>
      )}
    </aside>
  )
}
