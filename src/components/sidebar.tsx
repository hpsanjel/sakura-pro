"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect, useRef, useMemo } from "react"
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  User,
  Settings,
  X,
  Download,
} from "lucide-react"
import { useAuthProtection } from "@/hooks/useAuthProtection"
import { useUnreadCount } from "@/hooks/useUnreadCount"
import { useNotificationCount } from "@/hooks/useNotificationCount"
import {
  getGroupedNavigation,
  isRouteActive,
  type NavItem,
} from "@/lib/navigation"
import { NavIcon } from "@/components/nav-icon"
import { usePWA } from "@/components/pwa-provider"

interface SidebarProps {
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

export default function Sidebar({
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const { data: session } = useSession()
  const { handleSignOut } = useAuthProtection()
  const pathname = usePathname()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({})
  const profileRef = useRef<HTMLDivElement>(null)
  const { unreadCount } = useUnreadCount()
  const { notificationCount } = useNotificationCount()
  const { canInstall, promptInstall } = usePWA()

  const userRole = session?.user?.role || ""
  const groupedItems = useMemo(() => getGroupedNavigation(userRole), [userRole])

  // Auto-expand any parent menu whose submenu route is currently active
  useEffect(() => {
    const activeParents: Record<string, boolean> = {}
    for (const items of Object.values(groupedItems)) {
      for (const item of items) {
        if (item.children) {
          const hasActiveChild = item.children.some((child) =>
            isRouteActive(pathname, child.href, {
              exact: child.exact,
              excludePrefixes: child.excludePrefixes,
            })
          )
          if (hasActiveChild) {
            activeParents[item.id] = true
          }
        }
      }
    }
    if (Object.keys(activeParents).length > 0) {
      setOpenMenus((prev) => ({ ...prev, ...activeParents }))
    }
  }, [pathname, groupedItems])

  // Close mobile drawer automatically on route change
  useEffect(() => {
    onCloseMobile?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Prevent background body scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = original
    }
  }, [mobileOpen])

  const toggleMenu = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const getBadgeCount = (badgeKey?: NavItem["badgeKey"]) => {
    if (badgeKey === "messages") return unreadCount
    if (badgeKey === "notifications") return notificationCount
    return 0
  }

  const renderNavContent = (isMobileDrawer: boolean) => (
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
      {isMobileDrawer && canInstall && (
        <button
          type="button"
          onClick={() => promptInstall()}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold active:scale-[0.99] transition-transform"
        >
          <span>Install SakuraPro Mobile App</span>
          <Download className="w-3.5 h-3.5 shrink-0" />
        </button>
      )}

      {Object.entries(groupedItems).map(([section, items], sectionIdx) => (
        <div
          key={section}
          className={sectionIdx > 0 ? "pt-2.5 border-t border-gray-100" : ""}
        >
          <h3 className="px-2.5 mb-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
            {section}
          </h3>
          <nav className="space-y-0.5">
            {items.map((item) => {
              if (item.children && item.children.length > 0) {
                const isChildActive = item.children.some((child) =>
                  isRouteActive(pathname, child.href, {
                    exact: child.exact,
                    excludePrefixes: child.excludePrefixes,
                  })
                )
                const isExpanded = Boolean(openMenus[item.id])

                return (
                  <div key={item.id} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => toggleMenu(item.id)}
                      aria-expanded={isExpanded}
                      className={`w-full group flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                        isChildActive
                          ? "bg-indigo-50/80 text-indigo-700 font-semibold"
                          : "text-gray-700 hover:bg-gray-100/80 hover:text-gray-900"
                      }`}
                    >
                      <NavIcon
                        name={item.icon}
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isChildActive
                            ? "text-indigo-600"
                            : "text-gray-400 group-hover:text-gray-600"
                        }`}
                      />
                      <span className="flex-1 text-left truncate">{item.name}</span>
                      <ChevronRight
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                          isExpanded ? "rotate-90 text-indigo-500" : "text-gray-400"
                        }`}
                      />
                    </button>

                    {isExpanded && (
                      <div className="ml-4 pl-2.5 border-l border-gray-200 space-y-0.5 py-0.5">
                        {item.children.map((sub) => {
                          const subActive = isRouteActive(pathname, sub.href, {
                            exact: sub.exact,
                            excludePrefixes: sub.excludePrefixes,
                          })

                          return (
                            <Link
                              key={sub.id}
                              href={sub.href}
                              onClick={() => isMobileDrawer && onCloseMobile?.()}
                              className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition-colors ${
                                subActive
                                  ? "bg-indigo-600 text-white font-medium"
                                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                              }`}
                            >
                              <span className="truncate">{sub.name}</span>
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }

              const href = item.href || "/dashboard"
              const isActive = isRouteActive(pathname, href, { exact: item.exact })
              const badgeCount = getBadgeCount(item.badgeKey)

              return (
                <Link
                  key={item.id}
                  href={href}
                  onClick={() => isMobileDrawer && onCloseMobile?.()}
                  className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "text-gray-700 hover:bg-gray-100/80 hover:text-gray-900"
                  }`}
                >
                  <NavIcon
                    name={item.icon}
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-gray-400 group-hover:text-gray-600"
                    }`}
                  />
                  <span className="flex-1 truncate">{item.name}</span>
                  {badgeCount > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold shrink-0 ${
                        isActive
                          ? "bg-white text-indigo-600"
                          : item.badgeKey === "notifications"
                            ? "bg-rose-500 text-white"
                            : "bg-indigo-600 text-white"
                      }`}
                    >
                      {badgeCount > 99 ? "99+" : badgeCount}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </div>
      ))}
    </div>
  )

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex w-64 h-[calc(100vh-3.5rem)] bg-white border-r border-gray-200/80 fixed left-0 top-14 flex-col z-30">
        {renderNavContent(false)}

        {/* Desktop Profile Footer */}
        <div className="p-2.5 border-t border-gray-100 bg-gray-50/60">
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-white border border-transparent hover:border-gray-200 transition-all"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0">
                {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="text-xs font-semibold text-gray-900 truncate">
                  {session?.user?.name || "User"}
                </div>
                <div className="text-[11px] text-gray-500 capitalize truncate">
                  {userRole.toLowerCase() || "member"}
                </div>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${
                  isProfileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isProfileOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-1.5 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50">
                <div className="p-1 space-y-0.5">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    Profile Settings
                  </Link>
                  {userRole === "ADMIN" && (
                    <Link
                      href="/settings"
                      className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <Settings className="w-3.5 h-3.5 text-gray-400" />
                      Consultancy Settings
                    </Link>
                  )}
                  <div className="h-px bg-gray-100 my-0.5" />
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg w-full text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Minimalist Slide-Over App Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />

          <aside className="relative w-[82vw] max-w-[300px] h-full bg-white shadow-2xl flex flex-col z-10 pb-[env(safe-area-inset-bottom)]">
            {/* Compact Minimalist Top Strip */}
            <div className="px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-gray-100 flex items-center justify-between gap-2 bg-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-xs shrink-0">
                  {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-gray-900 truncate leading-tight">
                    {session?.user?.name || "User"}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
                    {userRole || "Member"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {renderNavContent(true)}

            {/* Slim Single-Row Footer Actions */}
            <div className="px-3 py-2.5 border-t border-gray-100 bg-gray-50/70 flex items-center gap-1.5">
              <Link
                href="/profile"
                onClick={onCloseMobile}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <User className="w-3.5 h-3.5 text-gray-500" />
                <span>Profile</span>
              </Link>
              {userRole === "ADMIN" && (
                <Link
                  href="/settings"
                  onClick={onCloseMobile}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Settings className="w-3.5 h-3.5 text-gray-500" />
                  <span>Settings</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-red-50 border border-red-100 text-xs font-medium text-red-600 hover:bg-red-100"
                aria-label="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                {userRole !== "ADMIN" && <span>Sign Out</span>}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
