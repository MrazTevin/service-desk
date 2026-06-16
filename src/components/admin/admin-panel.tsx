"use client"
import { useState } from "react"
import { USERS, ROLES, PERMISSIONS, type UserRole } from "@/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Check, X, Plus, ShieldCheck, Users, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

const roleColors: Record<UserRole, string> = {
  admin:    "bg-indigo-100 text-indigo-700 border border-indigo-200",
  agent:    "bg-sky-100 text-sky-700 border border-sky-200",
  reviewer: "bg-amber-100 text-amber-700 border border-amber-200",
  viewer:   "bg-slate-100 text-slate-600 border border-slate-200",
}

function UsersTab() {
  const [userRoles, setUserRoles] = useState<Record<string, UserRole>>(
    Object.fromEntries(USERS.map(u => [u.id, u.role]))
  )

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{USERS.length} users</p>
        <Button size="sm" className="gap-1.5 text-xs"><Plus className="h-3.5 w-3.5" />Invite User</Button>
      </div>
      <div className="rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">User</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Department</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Role</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {USERS.map((user, i) => (
              <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar userId={user.id} size="sm" showStatus colorIndex={i} />
                    <div>
                      <p className="font-semibold text-slate-800">{user.name}</p>
                      <p className="text-[10px] text-slate-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{user.department}</td>
                <td className="px-4 py-3">
                  <select
                    value={userRoles[user.id]}
                    onChange={e => setUserRoles(prev => ({ ...prev, [user.id]: e.target.value as UserRole }))}
                    className={cn("rounded-full px-2.5 py-1 text-[11px] font-medium border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer", roleColors[userRoles[user.id]])}
                  >
                    <option value="admin">Admin</option>
                    <option value="agent">Agent</option>
                    <option value="reviewer">Reviewer</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full capitalize",
                    user.availability === "online" ? "bg-emerald-50 text-emerald-700" :
                    user.availability === "busy" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"
                  )}>
                    {user.availability}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Button variant="ghost" size="sm" className="text-xs text-slate-500">Edit</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function RolesTab() {
  const [selectedRole, setSelectedRole] = useState(ROLES[0])
  const [rolePerms, setRolePerms] = useState<Record<string, string[]>>(
    Object.fromEntries(ROLES.map(r => [r.id, [...r.permissions]]))
  )

  const togglePerm = (roleId: string, permId: string) => {
    setRolePerms(prev => {
      const current = prev[roleId]
      return {
        ...prev,
        [roleId]: current.includes(permId) ? current.filter(p => p !== permId) : [...current, permId],
      }
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Role list */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-700 mb-3">Roles</p>
        {ROLES.map(role => (
          <button
            key={role.id}
            onClick={() => setSelectedRole(role)}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors",
              selectedRole.id === role.id ? "border-indigo-200 bg-indigo-50" : "border-slate-100 hover:bg-slate-50"
            )}
          >
            <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: role.color + "20" }}>
              <ShieldCheck className="h-4 w-4" style={{ color: role.color }} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800 capitalize">{role.name}</p>
              <p className="text-[10px] text-slate-400">{role.permissions.length} permissions</p>
            </div>
          </button>
        ))}
        <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs mt-2">
          <Plus className="h-3.5 w-3.5" />New Role
        </Button>
      </div>

      {/* Permissions matrix */}
      <div className="lg:col-span-2">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-slate-700 capitalize">{selectedRole.name} Permissions</p>
          <Button size="sm" className="text-xs">Save Changes</Button>
        </div>
        <div className="rounded-xl border border-slate-100 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Permission</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                <th className="text-center px-4 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Granted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {PERMISSIONS.map(perm => {
                const granted = rolePerms[selectedRole.id]?.includes(perm.id)
                return (
                  <tr key={perm.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-2.5">
                      <span className="font-mono text-[11px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">{perm.name}</span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-500">{perm.description}</td>
                    <td className="px-4 py-2.5 text-center">
                      <button
                        onClick={() => togglePerm(selectedRole.id, perm.id)}
                        className={cn(
                          "h-6 w-6 rounded-full flex items-center justify-center mx-auto transition-colors",
                          granted ? "bg-emerald-100 text-emerald-600 hover:bg-emerald-200" : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                        )}
                      >
                        {granted ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export function AdminPanel() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center">
          <ShieldCheck className="h-5 w-5 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Admin Panel</h2>
          <p className="text-xs text-slate-500">Manage users, roles, and permissions</p>
        </div>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users" className="gap-1.5"><Users className="h-3.5 w-3.5" />Users</TabsTrigger>
          <TabsTrigger value="roles" className="gap-1.5"><Lock className="h-3.5 w-3.5" />Roles & Permissions</TabsTrigger>
        </TabsList>
        <TabsContent value="users"><UsersTab /></TabsContent>
        <TabsContent value="roles"><RolesTab /></TabsContent>
      </Tabs>
    </div>
  )
}
