"use client"
import { useState, useEffect } from "react"
import { TicketList } from "./ticket-list"
import { TicketDetail } from "./ticket-detail"
import { useAuth } from "@/lib/auth-context"
import { TICKETS } from "@/lib/mock-data"

interface InboxViewProps {
  initialTicketId?: string | null
  onTicketOpened?: () => void
}

export function InboxView({ initialTicketId, onTicketOpened }: InboxViewProps) {
  const { user } = useAuth()

  // Default: first ticket assigned to the user (for agents), or first ticket overall
  const defaultTicket = () => {
    if (!user) return TICKETS[0]?.id ?? null
    if (user.role === "agent") {
      return TICKETS.find(t => t.assignees.includes(user.id))?.id ?? null
    }
    return TICKETS[0]?.id ?? null
  }

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(defaultTicket)

  // When navigated from queue/notification with a specific ticket
  useEffect(() => {
    if (initialTicketId) {
      setSelectedTicketId(initialTicketId)
      onTicketOpened?.()
    }
  }, [initialTicketId])

  return (
    <div className="flex h-full overflow-hidden">
      {/* Ticket list column */}
      <div className="w-[280px] shrink-0 h-full overflow-hidden border-r border-slate-100">
        <TicketList selectedId={selectedTicketId} onSelect={setSelectedTicketId} />
      </div>
      {/* Detail panel */}
      <div className="flex-1 h-full overflow-hidden">
        <TicketDetail ticketId={selectedTicketId} />
      </div>
    </div>
  )
}
