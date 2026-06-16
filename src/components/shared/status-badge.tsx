import { Badge } from "@/components/ui/badge"
import { type TicketStatus, type TicketPriority } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

const statusConfig: Record<TicketStatus, { label: string; className: string }> = {
  open:      { label: "Open",      className: "bg-blue-50 text-blue-700 border border-blue-100" },
  pending:   { label: "Pending",   className: "bg-amber-50 text-amber-700 border border-amber-100" },
  resolved:  { label: "Resolved",  className: "bg-emerald-50 text-emerald-700 border border-emerald-100" },
  overdue:   { label: "Overdue",   className: "bg-red-50 text-red-700 border border-red-100" },
  escalated: { label: "Escalated", className: "bg-purple-50 text-purple-700 border border-purple-100" },
}

const priorityConfig: Record<TicketPriority, { label: string; className: string; dot: string }> = {
  low:      { label: "Low",      className: "bg-slate-50 text-slate-600 border border-slate-100", dot: "bg-slate-400" },
  medium:   { label: "Medium",   className: "bg-amber-50 text-amber-700 border border-amber-100", dot: "bg-amber-500" },
  high:     { label: "High",     className: "bg-orange-50 text-orange-700 border border-orange-100", dot: "bg-orange-500" },
  critical: { label: "Critical", className: "bg-red-50 text-red-700 border border-red-100", dot: "bg-red-500" },
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  const cfg = statusConfig[status]
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", cfg.className)}>{cfg.label}</span>
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const cfg = priorityConfig[priority]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", cfg.className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  )
}
