"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { LayoutGrid } from "lucide-react"
import { getBottomTabs, isRouteActive } from "@/lib/navigation"
import { NavIcon } from "@/components/nav-icon"
import { useUnreadCount } from "@/hooks/useUnreadCount"
import { useNotificationCount } from "@/hooks/useNotificationCount"

interface MobileBottomNavProps {
  onOpenMore: () => void
  moreOpen: boolean
}

export default function MobileBottomNav({
  onOpenMore,
  moreOpen,
}: MobileBottomNavProps) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const { unreadCount } = useUnreadCount()
  const { notificationCount } = useNotificationCount()

  const role = session?.user?.role || ""
  const tabs = getBottomTabs(role)

  const isAnyTabActive = tabs.some((tab) =>
    isRouteActive(pathname, tab.href, {
      exact: tab.href === "/dashboard",
      excludePrefixes:
        tab.href === "/students"
          ? ["/students/add"]
          : tab.href === "/financial"
            ? ["/financial/office-expenses"]
            : undefined,
    })
  )

  const hasHiddenAlerts =
    (unreadCount > 0 && !tabs.some((t) => t.badgeKey === "messages")) ||
    (notificationCount > 0 && !tabs.some((t) => t.badgeKey === "notifications"))

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-gray-200/80 shadow-[0_-6px_24px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {tabs.map((tab) => {
          const isActive = isRouteActive(pathname, tab.href, {
            exact: tab.href === "/dashboard",
            excludePrefixes:
              tab.href === "/students"
                ? ["/students/add"]
                : tab.href === "/financial"
                  ? ["/financial/office-expenses"]
                  : undefined,
          })

          const badgeCount =
            tab.badgeKey === "messages"
              ? unreadCount
              : tab.badgeKey === "notifications"
                ? notificationCount
                : 0

          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-all active:scale-95 ${
                isActive
                  ? "text-indigo-600"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-1 rounded-b-full bg-gradient-to-r from-blue-600 to-purple-600" />
              )}
              <div className="relative">
                <NavIcon
                  name={tab.icon}
                  className={`w-5 h-5 transition-transform ${
                    isActive ? "scale-110 text-indigo-600" : ""
                  }`}
                />
                {badgeCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                    {badgeCount > 9 ? "9+" : badgeCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] leading-none truncate max-w-[64px] ${
                  isActive ? "font-bold text-indigo-600" : "font-medium"
                }`}
              >
                {tab.name}
              </span>
            </Link>
          )
        })}

        {/* 5th Tab: More / Full Menu Drawer */}
        <button
          type="button"
          onClick={onOpenMore}
          className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-all active:scale-95 ${
            moreOpen || !isAnyTabActive
              ? "text-indigo-600"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          {(moreOpen || !isAnyTabActive) && (
            <span className="absolute top-0 w-8 h-1 rounded-b-full bg-gradient-to-r from-blue-600 to-purple-600" />
          )}
          <div className="relative">
            <LayoutGrid
              className={`w-5 h-5 transition-transform ${
                moreOpen || !isAnyTabActive ? "scale-110 text-indigo-600" : ""
              }`}
            />
            {hasHiddenAlerts && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </div>
          <span
            className={`text-[10px] leading-none ${
              moreOpen || !isAnyTabActive ? "font-bold text-indigo-600" : "font-medium"
            }`}
          >
            Menu
          </span>
        </button>
      </div>
    </nav>
  )
}
