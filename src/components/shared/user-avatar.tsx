import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { USERS, type UserAvailability } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

const availabilityColors: Record<UserAvailability, string> = {
  online:  "bg-emerald-500",
  busy:    "bg-amber-500",
  offline: "bg-slate-300",
}

const avatarColors = [
  "bg-indigo-100 text-indigo-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
]

interface UserAvatarProps {
  userId: string
  size?: "sm" | "md" | "lg"
  showStatus?: boolean
  showTooltip?: boolean
  colorIndex?: number
}

export function UserAvatar({ userId, size = "md", showStatus = false, showTooltip = true, colorIndex = 0 }: UserAvatarProps) {
  const user = USERS.find(u => u.id === userId)
  if (!user) return null

  const sizeClass = { sm: "h-6 w-6 text-[10px]", md: "h-8 w-8 text-xs", lg: "h-10 w-10 text-sm" }[size]
  const dotSize = { sm: "h-1.5 w-1.5", md: "h-2 w-2", lg: "h-2.5 w-2.5" }[size]
  const colorClass = avatarColors[colorIndex % avatarColors.length]

  const avatar = (
    <div className="relative inline-flex">
      <Avatar className={sizeClass}>
        <AvatarFallback className={colorClass}>{user.avatar}</AvatarFallback>
      </Avatar>
      {showStatus && (
        <span className={cn("absolute bottom-0 right-0 rounded-full border-2 border-white", dotSize, availabilityColors[user.availability])} />
      )}
    </div>
  )

  if (!showTooltip) return avatar

  return (
    <Tooltip>
      <TooltipTrigger asChild>{avatar}</TooltipTrigger>
      <TooltipContent>
        <p className="font-medium">{user.name}</p>
        <p className="text-slate-400 capitalize">{user.role} · {user.availability}</p>
      </TooltipContent>
    </Tooltip>
  )
}

export function AvatarStack({ userIds, max = 3 }: { userIds: string[]; max?: number }) {
  const visible = userIds.slice(0, max)
  const overflow = userIds.length - max

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((id, i) => (
        <div key={id} className="ring-2 ring-white rounded-full">
          <UserAvatar userId={id} size="sm" showStatus colorIndex={i} />
        </div>
      ))}
      {overflow > 0 && (
        <div className="ring-2 ring-white rounded-full h-6 w-6 bg-slate-100 flex items-center justify-center text-[10px] font-semibold text-slate-600">
          +{overflow}
        </div>
      )}
    </div>
  )
}
