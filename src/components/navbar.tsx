"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Bell, Mail, Download } from "lucide-react"
import { getPageTitle } from "@/lib/navigation"
import { useUnreadCount } from "@/hooks/useUnreadCount"
import { useNotificationCount } from "@/hooks/useNotificationCount"
import { usePWA } from "@/components/pwa-provider"

interface NavbarProps {
  onOpenMobileMenu?: () => void
}

export default function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const { unreadCount } = useUnreadCount()
  const { notificationCount } = useNotificationCount()
  const { canInstall, promptInstall } = usePWA()

  const role = session?.user?.role || ""
  const pageTitle = getPageTitle(pathname, role)
  const initial = session?.user?.name?.charAt(0)?.toUpperCase() || "U"

  const getRoleBadgeClass = () => {
    const baseClasses =
      "inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase backdrop-blur-md border"

    switch (role.toUpperCase()) {
      case "SUPERADMIN":
        return `${baseClasses} bg-purple-50/80 text-purple-700 border-purple-200`
      case "ADMIN":
        return `${baseClasses} bg-indigo-50/80 text-indigo-700 border-indigo-200`
      case "COUNSELOR":
        return `${baseClasses} bg-blue-50/80 text-blue-700 border-blue-200`
      case "TEACHER":
        return `${baseClasses} bg-amber-50/80 text-amber-700 border-amber-200`
      case "STUDENT":
        return `${baseClasses} bg-emerald-50/80 text-emerald-700 border-emerald-200`
      default:
        return `${baseClasses} bg-gray-100/80 text-gray-700 border-gray-200`
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-lg border-b border-gray-200/80 pt-[env(safe-area-inset-top)]">
      <div className="h-13 lg:h-14 px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Mobile Menu Trigger + Brand / Dynamic Title */}
        <div className="flex items-center gap-2 min-w-0">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-gray-700 hover:bg-gray-100 active:scale-95 transition-all"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {/* Brand */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2 no-underline group shrink-0"
          >
            <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-2xs">
              S
            </div>
            <span className="hidden lg:inline text-sm font-bold text-gray-900 tracking-tight">
              StudyAbroad <span className="text-indigo-600">Pro</span>
            </span>
          </Link>

          <div className="hidden lg:block h-5 w-px bg-gray-200 mx-1.5" />
          <h1 className="text-sm font-semibold text-gray-900 truncate">
            {pageTitle}
          </h1>
        </div>

        {/* Right: Install CTA, Role Badge, Quick Actions & Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Install App</span>
            </button>
          )}

          {role && (
            <span className={`hidden md:inline-flex ${getRoleBadgeClass()}`}>
              {role}
            </span>
          )}

          {/* Messages Quick Action */}
          <Link
            href="/messages"
            className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-indigo-600 active:scale-95 transition-all"
            aria-label="Messages"
          >
            <Mail className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          {/* Notifications Quick Action */}
          <Link
            href="/notifications"
            className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-indigo-600 active:scale-95 transition-all"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </Link>

          {/* Profile Avatar */}
          <Link
            href="/profile"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white font-semibold text-xs shadow-sm hover:shadow-md active:scale-95 transition-all lg:hidden"
            aria-label="Profile Settings"
          >
            {initial}
          </Link>
        </div>
      </div>
    </header>
  )
}
