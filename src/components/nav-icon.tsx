"use client"

import {
  Home,
  LayoutGrid,
  Users,
  GitBranch,
  GraduationCap,
  FileText,
  CheckSquare,
  BookOpen,
  TrendingUp,
  Wallet,
  Package,
  BarChart3,
  Mail,
  Bell,
  Zap,
  UserCog,
  Settings,
  Building2,
  Database,
  User,
} from "lucide-react"
import type { NavIconName } from "@/lib/navigation"

const ICON_MAP: Record<NavIconName, React.ComponentType<{ className?: string }>> = {
  dashboard: Home,
  students: Users,
  admissions: GitBranch,
  applications: GraduationCap,
  documents: FileText,
  tasks: CheckSquare,
  teaching: BookOpen,
  progress: TrendingUp,
  financial: Wallet,
  inventory: Package,
  reports: BarChart3,
  messages: Mail,
  notifications: Bell,
  workflows: Zap,
  team: UserCog,
  settings: Settings,
  consultancies: Building2,
  database: Database,
  profile: User,
}

export function NavIcon({
  name,
  className = "w-5 h-5",
}: {
  name: NavIconName
  className?: string
}) {
  const Icon = ICON_MAP[name] || LayoutGrid
  return <Icon className={className} />
}
