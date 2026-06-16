"use client"
import { useState, useMemo } from "react"
import { TICKETS, USERS, type Ticket, type TicketStatus, type TicketPriority } from "@/lib/mock-data"
import { StatusBadge, PriorityBadge } from "@/components/shared/status-badge"
import { AvatarStack } from "@/components/shared/user-avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAuth } from "@/lib/auth-context"
import { formatDistanceToNow } from "date-fns"
import { AlertTriangle, Filter, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface TicketListProps {
  selectedId: string | null
  onSelect: (id: string) => void
}

export function TicketList({ selectedId, onSelect }: TicketListProps) {
  const { user } = useAuth()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all")

  // Agents only see their own tickets; admins/reviewers see all
  const baseTickets = useMemo(() => {
    if (!user) return TICKETS
    if (user.role === "agent") return TICKETS.filter(t => t.assignees.includes(user.id))
    return TICKETS
  }, [user])

  const filtered = useMemo(() => {
    return baseTickets.filter(t => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false
      if (assigneeFilter !== "all" && !t.assignees.includes(assigneeFilter)) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const matches =
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.tags.some(tag => tag.toLowerCase().includes(q))
        if (!matches) return false
      }
      return true
    })
  }, [baseTickets, statusFilter, priorityFilter, assigneeFilter, search])

  const hasActiveFilters = statusFilter !== "all" || priorityFilter !== "all" || assigneeFilter !== "all" || search.trim()

  const clearAll = () => {
    setSearch("")
    setStatusFilter("all")
    setPriorityFilter("all")
    setAssigneeFilter("all")
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Search */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tickets..."
            className="w-full h-8 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-8 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="px-3 pb-3 border-b border-slate-100 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            <Filter className="h-3 w-3" />Filters
          </div>
          {hasActiveFilters && (
            <button onClick={clearAll} className="text-[10px] text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-0.5">
              <X className="h-3 w-3" />Clear
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="escalated">Escalated</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Priority" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          {/* Only show assignee filter for admin/reviewer */}
          {user && user.role !== "agent" && (
            <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
              <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Assignee" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Assignees</SelectItem>
                {USERS.map(u => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-slate-400">
            {filtered.length} ticket{filtered.length !== 1 ? "s" : ""}
            {user?.role === "agent" && <span className="ml-1 text-indigo-500">(assigned to you)</span>}
          </p>
          {search && (
            <p className="text-[10px] text-indigo-500">Searching: &quot;{search}&quot;</p>
          )}
        </div>
      </div>

      {/* List */}
      <ScrollArea className="flex-1">
        <div className="divide-y divide-slate-50">
          {filtered.map(ticket => (
            <TicketRow
              key={ticket.id}
              ticket={ticket}
              isSelected={selectedId === ticket.id}
              onClick={() => onSelect(ticket.id)}
              searchQuery={search}
            />
          ))}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 px-4 text-center">
              <Search className="h-8 w-8 mb-2 opacity-30" />
              <p className="text-sm font-medium">No tickets found</p>
              <p className="text-xs mt-1">
                {search ? `No results for "${search}"` : "Try adjusting your filters"}
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

function highlight(text: string, query: string) {
  if (!query.trim()) return <>{text}</>
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
  const parts = text.split(regex)
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-yellow-100 text-yellow-900 rounded-sm px-0.5">{part}</mark>
        ) : part
      )}
    </>
  )
}

function TicketRow({ ticket, isSelected, onClick, searchQuery }: {
  ticket: Ticket; isSelected: boolean; onClick: () => void; searchQuery: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left px-4 py-3.5 hover:bg-slate-50 transition-colors border-l-2",
        isSelected ? "bg-indigo-50/60 border-l-indigo-500" : "border-l-transparent"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <span className="text-[10px] font-mono text-slate-400">{ticket.id}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          {ticket.escalated && <AlertTriangle className="h-3 w-3 text-red-500" />}
          {ticket.sla.breached && <span className="text-[9px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">SLA</span>}
        </div>
      </div>
      <p className={cn("text-xs font-medium leading-snug mb-2 line-clamp-2", isSelected ? "text-indigo-900" : "text-slate-800")}>
        {highlight(ticket.title, searchQuery)}
      </p>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
        <AvatarStack userIds={ticket.assignees} max={2} />
      </div>
      <p className="text-[10px] text-slate-400 mt-2">
        {formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}
      </p>
    </button>
  )
}
