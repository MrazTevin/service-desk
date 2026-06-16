"use client"
import { useState, useEffect, useRef } from "react"
import { TICKETS, USERS, type Ticket } from "@/lib/mock-data"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { StatusBadge, PriorityBadge } from "@/components/shared/status-badge"
import { UserAvatar, AvatarStack } from "@/components/shared/user-avatar"
import { Separator } from "@/components/ui/separator"
import { formatDistanceToNow, format, differenceInSeconds } from "date-fns"
import {
  MessageSquare, Clock, Users, AlertTriangle, Activity, CheckCircle2,
  Paperclip, Send, Lock, Globe, ChevronDown, ChevronUp, Flame
} from "lucide-react"
import { cn } from "@/lib/utils"

interface TicketDetailProps {
  ticketId: string | null
}

function useSLACountdown(deadline: string) {
  const [secondsLeft, setSecondsLeft] = useState(() => differenceInSeconds(new Date(deadline), new Date()))
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(differenceInSeconds(new Date(deadline), new Date()))
    }, 1000)
    return () => clearInterval(interval)
  }, [deadline])
  return secondsLeft
}

function SLATimer({ label, deadline, met }: { label: string; deadline: string; met: boolean | null }) {
  const secondsLeft = useSLACountdown(deadline)
  const isBreached = secondsLeft < 0
  const totalSeconds = 8 * 3600
  const progress = Math.max(0, Math.min(100, ((totalSeconds - Math.abs(secondsLeft)) / totalSeconds) * 100))

  const abs = Math.abs(secondsLeft)
  const h = Math.floor(abs / 3600)
  const m = Math.floor((abs % 3600) / 60)
  const s = abs % 60
  const timeStr = `${h}h ${m}m ${s}s`

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">{label}</span>
        <div className="flex items-center gap-1.5">
          {met === true && <span className="text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />Met</span>}
          {met === false && <span className="text-red-600 font-medium flex items-center gap-1"><AlertTriangle className="h-3 w-3" />Breached</span>}
          {met === null && (
            <span className={cn("font-mono font-semibold", isBreached ? "text-red-600" : secondsLeft < 3600 ? "text-amber-600" : "text-slate-700")}>
              {isBreached ? "−" : ""}{timeStr}
            </span>
          )}
        </div>
      </div>
      <Progress
        value={met === true ? 100 : isBreached ? 100 : progress}
        indicatorClassName={cn(
          met === true ? "bg-emerald-500" :
          isBreached || met === false ? "bg-red-500" :
          secondsLeft < 3600 ? "bg-amber-500" : "bg-indigo-500"
        )}
      />
      <p className="text-[10px] text-slate-400">Deadline: {format(new Date(deadline), "MMM d, h:mm a")}</p>
    </div>
  )
}

function CommentsTab({ ticket }: { ticket: Ticket }) {
  const [message, setMessage] = useState("")
  const [isInternal, setIsInternal] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1 px-4">
        <div className="space-y-4 py-4">
          {ticket.comments.map(comment => {
            const user = USERS.find(u => u.id === comment.userId)
            const isMe = comment.userId === "u1"
            return (
              <div key={comment.id} className={cn("flex gap-3", isMe && "flex-row-reverse")}>
                <UserAvatar userId={comment.userId} size="sm" showTooltip={false} colorIndex={USERS.findIndex(u => u.id === comment.userId)} />
                <div className={cn("max-w-[75%] space-y-1", isMe && "items-end flex flex-col")}>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-700">{user?.name}</span>
                    {comment.isInternal && (
                      <span className="flex items-center gap-0.5 text-[9px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full font-medium">
                        <Lock className="h-2.5 w-2.5" />Internal
                      </span>
                    )}
                  </div>
                  <div className={cn(
                    "rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                    isMe
                      ? "bg-indigo-600 text-white rounded-tr-sm"
                      : comment.isInternal
                        ? "bg-amber-50 text-amber-900 border border-amber-100 rounded-tl-sm"
                        : "bg-slate-100 text-slate-800 rounded-tl-sm"
                  )}>
                    {comment.content}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span>{formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}</span>
                    {comment.readBy.length > 0 && (
                      <span className="flex items-center gap-0.5">
                        <Globe className="h-2.5 w-2.5" />
                        Read by {comment.readBy.length}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t border-slate-100 p-3 space-y-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsInternal(false)}
            className={cn("flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-colors", !isInternal ? "bg-indigo-100 text-indigo-700 font-medium" : "text-slate-500 hover:bg-slate-100")}
          >
            <Globe className="h-3 w-3" />Reply
          </button>
          <button
            onClick={() => setIsInternal(true)}
            className={cn("flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-colors", isInternal ? "bg-amber-100 text-amber-700 font-medium" : "text-slate-500 hover:bg-slate-100")}
          >
            <Lock className="h-3 w-3" />Internal Note
          </button>
        </div>
        <div className={cn("flex items-end gap-2 rounded-xl border p-2.5 transition-colors", isInternal ? "border-amber-200 bg-amber-50/50" : "border-slate-200 bg-white")}>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder={isInternal ? "Add an internal note..." : "Type a reply..."}
            rows={2}
            className="flex-1 resize-none bg-transparent text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <Button variant="ghost" size="icon-sm"><Paperclip className="h-3.5 w-3.5" /></Button>
            <Button size="icon-sm" disabled={!message.trim()} className={isInternal ? "bg-amber-500 hover:bg-amber-600" : ""}>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function AssignmentTab({ ticket }: { ticket: Ticket }) {
  const assigned = USERS.filter(u => ticket.assignees.includes(u.id))
  const unassigned = USERS.filter(u => !ticket.assignees.includes(u.id))

  return (
    <div className="p-4 space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-700 mb-3">Assigned Team ({assigned.length})</p>
        <div className="space-y-2">
          {assigned.map((user, i) => (
            <div key={user.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
              <UserAvatar userId={user.id} size="md" showStatus colorIndex={i} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800">{user.name}</p>
                <p className="text-[11px] text-slate-400 capitalize">{user.role} · {user.department}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full capitalize",
                  user.availability === "online" ? "bg-emerald-50 text-emerald-700" :
                  user.availability === "busy" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"
                )}>
                  {user.availability}
                </span>
                <Button variant="ghost" size="icon-sm" className="text-slate-400 hover:text-red-500">
                  <span className="text-xs">×</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <p className="text-xs font-semibold text-slate-700 mb-3">Add Assignee</p>
        <div className="space-y-1.5">
          {unassigned.map((user, i) => (
            <div key={user.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors group">
              <UserAvatar userId={user.id} size="sm" showStatus colorIndex={i + assigned.length} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-700">{user.name}</p>
                <p className="text-[10px] text-slate-400">{user.activeTickets} active tickets</p>
              </div>
              <Button variant="outline" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity h-6 text-[10px]">
                Assign
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SLATab({ ticket }: { ticket: Ticket }) {
  return (
    <div className="p-4 space-y-5">
      {ticket.sla.breached && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-100">
          <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-red-700">SLA Breached</p>
            <p className="text-[11px] text-red-600 mt-0.5">Resolution deadline was missed. Immediate action required.</p>
          </div>
        </div>
      )}
      <div className="space-y-4">
        <SLATimer label="First Response" deadline={ticket.sla.responseDeadline} met={ticket.sla.responseMet} />
        <Separator />
        <SLATimer label="Resolution" deadline={ticket.sla.resolutionDeadline} met={ticket.sla.resolutionMet} />
      </div>
      <div className="p-3 rounded-lg bg-slate-50 space-y-1.5">
        <p className="text-xs font-semibold text-slate-700">SLA Policy</p>
        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500">
          <span>Response target</span><span className="text-slate-700 font-medium">4 hours</span>
          <span>Resolution target</span><span className="text-slate-700 font-medium">8 hours</span>
          <span>Priority</span><span className="capitalize text-slate-700 font-medium">{ticket.priority}</span>
        </div>
      </div>
    </div>
  )
}

function EscalationTab({ ticket }: { ticket: Ticket }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="p-4 space-y-4">
      {ticket.escalated ? (
        <div className="space-y-3">
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-purple-50 border border-purple-100">
            <Flame className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-purple-800">Ticket Escalated</p>
              <p className="text-[11px] text-purple-600 mt-1">{ticket.escalationReason}</p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 space-y-2">
            <p className="text-xs font-semibold text-slate-700">Escalation Details</p>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500">
              <span>Escalated by</span><span className="text-slate-700 font-medium">Alex Morgan</span>
              <span>Escalated to</span><span className="text-slate-700 font-medium">Engineering Lead</span>
              <span>Time</span><span className="text-slate-700 font-medium">3 hours ago</span>
              <span>Level</span><span className="text-slate-700 font-medium">L2 → L3</span>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full text-xs">De-escalate Ticket</Button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">This ticket has not been escalated. Escalate if the issue requires senior attention.</p>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-700">Escalation Reason</label>
            <textarea
              rows={3}
              placeholder="Describe why this ticket needs escalation..."
              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-700">Escalate To</label>
            <select className="w-full h-8 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option>Engineering Lead</option>
              <option>Support Manager</option>
              <option>CTO</option>
            </select>
          </div>
          <Button variant="warning" size="sm" className="w-full gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Escalate Ticket
          </Button>
        </div>
      )}
    </div>
  )
}

function ActivityTab({ ticket }: { ticket: Ticket }) {
  const eventColors: Record<string, string> = {
    created: "bg-slate-200",
    assigned: "bg-indigo-400",
    reassigned: "bg-indigo-400",
    status_changed: "bg-sky-400",
    priority_changed: "bg-amber-400",
    comment: "bg-violet-400",
    escalated: "bg-red-500",
    sla_breach: "bg-red-500",
    resolved: "bg-emerald-500",
  }

  return (
    <div className="p-4">
      <div className="relative">
        <div className="absolute left-3 top-0 bottom-0 w-px bg-slate-100" />
        <div className="space-y-4">
          {[...ticket.activity].reverse().map(event => {
            const user = USERS.find(u => u.id === event.userId)
            const isHighlight = event.type === "escalated" || event.type === "sla_breach"
            return (
              <div key={event.id} className="flex gap-3 relative">
                <div className={cn("h-6 w-6 rounded-full shrink-0 flex items-center justify-center z-10", eventColors[event.type] ?? "bg-slate-200")}>
                  <span className="h-2 w-2 rounded-full bg-white" />
                </div>
                <div className={cn("flex-1 pb-1 rounded-lg p-2.5 -mt-0.5", isHighlight ? "bg-red-50 border border-red-100" : "bg-slate-50")}>
                  <p className={cn("text-xs font-medium", isHighlight ? "text-red-700" : "text-slate-800")}>{event.description}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {user && <span className="text-[10px] text-slate-500">{user.name}</span>}
                    <span className="text-[10px] text-slate-400">{formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function ResolutionTab({ ticket }: { ticket: Ticket }) {
  const [notes, setNotes] = useState(ticket.resolution ?? "")

  return (
    <div className="p-4 space-y-4">
      {ticket.status === "resolved" ? (
        <div className="space-y-3">
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-emerald-800">Ticket Resolved</p>
              <p className="text-[11px] text-emerald-600 mt-0.5">Resolved {formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}</p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50">
            <p className="text-xs font-semibold text-slate-700 mb-2">Resolution Notes</p>
            <p className="text-xs text-slate-600 leading-relaxed">{ticket.resolution}</p>
          </div>
          <Button variant="outline" size="sm" className="w-full text-xs">Reopen Ticket</Button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">Document the resolution before closing this ticket.</p>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-700">Resolution Notes</label>
            <textarea
              rows={4}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Describe how the issue was resolved..."
              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-700">Root Cause</label>
            <select className="w-full h-8 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option>Configuration Error</option>
              <option>Code Bug</option>
              <option>Infrastructure Issue</option>
              <option>Third-party Service</option>
              <option>User Error</option>
            </select>
          </div>
          <Button variant="success" size="sm" className="w-full gap-1.5" disabled={!notes.trim()}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark as Resolved
          </Button>
        </div>
      )}
    </div>
  )
}

export function TicketDetail({ ticketId }: TicketDetailProps) {
  const ticket = TICKETS.find(t => t.id === ticketId)

  if (!ticketId || !ticket) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50/50 text-slate-400">
        <MessageSquare className="h-10 w-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">Select a ticket to view details</p>
        <p className="text-xs mt-1">Click any ticket from the list</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-white min-w-0 h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 shrink-0">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-mono text-slate-400">{ticket.id}</span>
              {ticket.escalated && (
                <span className="flex items-center gap-1 text-[10px] font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                  <Flame className="h-2.5 w-2.5" />ESCALATED
                </span>
              )}
            </div>
            <h2 className="text-sm font-semibold text-slate-900 leading-snug">{ticket.title}</h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{ticket.description}</p>
        <div className="flex items-center gap-3 mt-3 flex-wrap">
          <span className="text-[11px] text-slate-400">
            Created {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
          </span>
          <span className="text-slate-200">·</span>
          <span className="text-[11px] text-slate-400">{ticket.category}</span>
          <span className="text-slate-200">·</span>
          <div className="flex items-center gap-1.5">
            <AvatarStack userIds={ticket.assignees} max={3} />
            <span className="text-[11px] text-slate-400">{ticket.assignees.length} assignee{ticket.assignees.length !== 1 ? "s" : ""}</span>
          </div>
        </div>
        {ticket.tags.length > 0 && (
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            {ticket.tags.map(tag => (
              <span key={tag} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="comments" className="flex-1 flex flex-col min-h-0">
        <div className="px-4 pt-3 pb-0 border-b border-slate-100 shrink-0">
          <TabsList className="bg-transparent p-0 gap-0 h-auto">
            {[
              { value: "comments", label: "Chat", icon: MessageSquare },
              { value: "assignment", label: "Team", icon: Users },
              { value: "sla", label: "SLA", icon: Clock },
              { value: "escalation", label: "Escalate", icon: AlertTriangle },
              { value: "activity", label: "Timeline", icon: Activity },
              { value: "resolution", label: "Resolve", icon: CheckCircle2 },
            ].map(tab => {
              const Icon = tab.icon
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent data-[state=active]:text-indigo-700 data-[state=active]:shadow-none px-3 py-2 gap-1.5 text-[11px]"
                >
                  <Icon className="h-3 w-3" />
                  {tab.label}
                </TabsTrigger>
              )
            })}
          </TabsList>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden">
          <TabsContent value="comments" className="h-full m-0 flex flex-col">
            <CommentsTab ticket={ticket} />
          </TabsContent>
          <TabsContent value="assignment" className="h-full m-0 overflow-y-auto">
            <AssignmentTab ticket={ticket} />
          </TabsContent>
          <TabsContent value="sla" className="h-full m-0 overflow-y-auto">
            <SLATab ticket={ticket} />
          </TabsContent>
          <TabsContent value="escalation" className="h-full m-0 overflow-y-auto">
            <EscalationTab ticket={ticket} />
          </TabsContent>
          <TabsContent value="activity" className="h-full m-0 overflow-y-auto">
            <ActivityTab ticket={ticket} />
          </TabsContent>
          <TabsContent value="resolution" className="h-full m-0 overflow-y-auto">
            <ResolutionTab ticket={ticket} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
