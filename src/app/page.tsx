"use client"
import { useState, useEffect } from "react"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { canAccess } from "@/lib/auth"
import { Sidebar } from "@/components/layout/sidebar"
import { TopBar } from "@/components/layout/topbar"
import { DashboardView } from "@/components/dashboard/dashboard-view"
import { InboxView } from "@/components/inbox/inbox-view"
import { TechnicianDashboard } from "@/components/technician/technician-dashboard"
import { AdminPanel } from "@/components/admin/admin-panel"
import { NotificationCenter } from "@/components/notifications/notification-center"
import { LoginPage } from "@/components/auth/login-page"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ScrollArea } from "@/components/ui/scroll-area"
import { NOTIFICATIONS } from "@/lib/mock-data"

type View = "dashboard" | "inbox" | "technician" | "admin" | "notifications" | "settings"

const viewMeta: Record<View, { title: string; subtitle: string }> = {
  dashboard:     { title: "Dashboard",      subtitle: "Overview of your support operations" },
  inbox:         { title: "Ticket Inbox",   subtitle: "Manage and respond to tickets" },
  technician:    { title: "Technicians",    subtitle: "Agent availability and queue management" },
  admin:         { title: "Admin Panel",    subtitle: "Users, roles, and permissions" },
  notifications: { title: "Notifications", subtitle: "Stay on top of updates" },
  settings:      { title: "Settings",      subtitle: "Configure your workspace" },
}

// Default landing view per role
const roleDefaultView: Record<string, View> = {
  admin:    "dashboard",
  agent:    "inbox",
  reviewer: "dashboard",
  viewer:   "dashboard",
}

function AppShell() {
  const { user, isLoading } = useAuth()
  const [view, setView] = useState<View>("dashboard")
  // For navigating directly to a specific ticket from the queue
  const [inboxTicketId, setInboxTicketId] = useState<string | null>(null)
  const unreadCount = NOTIFICATIONS.filter(n => !n.read).length

  // Set default view based on role when user logs in
  useEffect(() => {
    if (user) {
      setView(roleDefaultView[user.role] ?? "dashboard")
    }
  }, [user?.id])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-500">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) return <LoginPage />

  const navigate = (v: string) => {
    const target = v as View
    if (!canAccess(user.role, target)) return
    setView(target)
  }

  const goToTicket = (ticketId: string) => {
    setInboxTicketId(ticketId)
    setView("inbox")
  }

  const meta = viewMeta[view]

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <Sidebar activeView={view} onNavigate={navigate} unreadCount={unreadCount} />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <TopBar
            title={meta.title}
            subtitle={meta.subtitle}
            onNewTicket={canAccess(user.role, "inbox") ? () => navigate("inbox") : undefined}
            onNotifications={() => navigate("notifications")}
            currentUser={user}
          />

          <main className="flex-1 overflow-hidden">
            {view === "dashboard" && (
              <ScrollArea className="h-full">
                <DashboardView onNavigateToInbox={() => navigate("inbox")} />
              </ScrollArea>
            )}
            {view === "inbox" && (
              <InboxView
                initialTicketId={inboxTicketId}
                onTicketOpened={() => setInboxTicketId(null)}
              />
            )}
            {view === "technician" && canAccess(user.role, "technician") && (
              <ScrollArea className="h-full">
                <TechnicianDashboard onViewTicket={goToTicket} />
              </ScrollArea>
            )}
            {view === "admin" && canAccess(user.role, "admin") && (
              <ScrollArea className="h-full">
                <AdminPanel />
              </ScrollArea>
            )}
            {view === "notifications" && (
              <ScrollArea className="h-full">
                <NotificationCenter onViewTicket={goToTicket} />
              </ScrollArea>
            )}
            {view === "settings" && (
              <div className="flex items-center justify-center h-full text-slate-400">
                <p className="text-sm">Settings coming soon</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
