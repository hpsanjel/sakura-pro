"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Navbar from "@/components/navbar"
import Sidebar from "@/components/sidebar"
import MobileBottomNav from "@/components/mobile-bottom-nav"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
    }
  }, [status, router])

  if (status === "loading") {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg animate-pulse">
            S
          </div>
          <div className="animate-spin rounded-full h-7 w-7 border-2 border-indigo-500 border-t-transparent" />
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50">
      <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <main className="pwa-main flex-1 min-w-0 lg:pl-64 pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-8">
        {children}
      </main>
      <MobileBottomNav
        moreOpen={mobileMenuOpen}
        onOpenMore={() => setMobileMenuOpen(true)}
      />
    </div>
  )
}
