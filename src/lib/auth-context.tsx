"use client"
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { type User } from "./mock-data"
import { getCurrentUser, login as doLogin, logout as doLogout, type AuthSession, getSession } from "./auth"

interface AuthContextValue {
  user: User | null
  session: AuthSession | null
  isLoading: boolean
  login: (email: string, password: string, remember: boolean) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<AuthSession | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Hydrate from storage on mount
    const currentUser = getCurrentUser()
    const currentSession = getSession()
    setUser(currentUser)
    setSession(currentSession)
    setIsLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const loggedIn = doLogin(email, password, remember)
    if (!loggedIn) return { success: false, error: "Invalid email or password" }
    setUser(loggedIn)
    setSession(getSession())
    return { success: true }
  }, [])

  const logout = useCallback(() => {
    doLogout()
    setUser(null)
    setSession(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, session, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
