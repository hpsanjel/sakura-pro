export type NavIconName =
  | "dashboard"
  | "students"
  | "admissions"
  | "applications"
  | "documents"
  | "tasks"
  | "teaching"
  | "progress"
  | "financial"
  | "inventory"
  | "reports"
  | "messages"
  | "notifications"
  | "workflows"
  | "team"
  | "settings"
  | "consultancies"
  | "database"
  | "profile"

export interface NavSubItem {
  id: string
  name: string
  href: string
  roles: string[]
  exact?: boolean
  excludePrefixes?: string[]
}

export interface NavItem {
  id: string
  name: string
  href?: string
  icon: NavIconName
  roles: string[]
  section: string
  badgeKey?: "messages" | "notifications"
  exact?: boolean
  children?: NavSubItem[]
}

export interface BottomTabItem {
  id: string
  name: string
  href: string
  icon: NavIconName
  badgeKey?: "messages" | "notifications"
}

export const NAV_SECTIONS_ORDER = [
  "Overview",
  "Students & Visa",
  "Operations",
  "Communication",
  "Admin",
] as const

export const NAVIGATION_ITEMS: NavItem[] = [
  // 1. Overview
  {
    id: "dashboard",
    name: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
    roles: ["SUPERADMIN", "ADMIN", "COUNSELOR", "TEACHER", "STUDENT", "EMPLOYEE"],
    section: "Overview",
    exact: true,
  },

  // 2. Students & Visa
  {
    id: "students-group",
    name: "Students",
    icon: "students",
    roles: ["ADMIN", "COUNSELOR"],
    section: "Students & Visa",
    children: [
      {
        id: "students-all",
        name: "All Students",
        href: "/students",
        roles: ["ADMIN", "COUNSELOR"],
        excludePrefixes: ["/students/add"],
      },
      {
        id: "students-add",
        name: "Add Student",
        href: "/students/add",
        roles: ["ADMIN", "COUNSELOR"],
        exact: true,
      },
      {
        id: "pipeline",
        name: "Visa Pipeline",
        href: "/pipeline",
        roles: ["ADMIN", "COUNSELOR"],
      },
    ],
  },
  {
    id: "admissions-group",
    name: "Admissions",
    icon: "admissions",
    roles: ["ADMIN", "COUNSELOR"],
    section: "Students & Visa",
    children: [
      {
        id: "applications",
        name: "Applications",
        href: "/applications",
        roles: ["ADMIN", "COUNSELOR"],
      },
      {
        id: "schools-all",
        name: "Partner Schools",
        href: "/schools",
        roles: ["ADMIN", "COUNSELOR"],
        excludePrefixes: ["/schools/add"],
      },
      {
        id: "schools-add",
        name: "Add School",
        href: "/schools/add",
        roles: ["ADMIN", "COUNSELOR"],
        exact: true,
      },
    ],
  },
  {
    id: "student-applications",
    name: "Applications",
    href: "/applications",
    icon: "applications",
    roles: ["STUDENT"],
    section: "Students & Visa",
  },
  {
    id: "documents",
    name: "Documents",
    href: "/documents",
    icon: "documents",
    roles: ["ADMIN", "COUNSELOR", "STUDENT"],
    section: "Students & Visa",
  },
  {
    id: "tasks-group",
    name: "Tasks",
    icon: "tasks",
    roles: ["ADMIN", "COUNSELOR"],
    section: "Students & Visa",
    children: [
      {
        id: "counselor-todos",
        name: "Task Manager",
        href: "/counselor-todos",
        roles: ["ADMIN", "COUNSELOR"],
      },
      {
        id: "student-todos-view",
        name: "Student To-Dos",
        href: "/student-todos",
        roles: ["ADMIN", "COUNSELOR"],
      },
    ],
  },
  {
    id: "student-todos",
    name: "My To-Do List",
    href: "/student-todos",
    icon: "tasks",
    roles: ["STUDENT"],
    section: "Students & Visa",
  },
  {
    id: "teaching-group",
    name: "Teaching",
    icon: "teaching",
    roles: ["TEACHER"],
    section: "Students & Visa",
    children: [
      {
        id: "teacher-classes",
        name: "My Classes",
        href: "/teacher/classes",
        roles: ["TEACHER"],
      },
      {
        id: "teacher-progress",
        name: "Student Progress",
        href: "/teacher/progress",
        roles: ["TEACHER"],
      },
      {
        id: "teacher-interviews",
        name: "Interviews",
        href: "/teacher/interviews",
        roles: ["TEACHER"],
      },
    ],
  },
  {
    id: "student-progress",
    name: "My Progress",
    href: "/student/progress",
    icon: "progress",
    roles: ["STUDENT"],
    section: "Students & Visa",
  },

  // 3. Operations
  {
    id: "financial-group",
    name: "Financials",
    icon: "financial",
    roles: ["ADMIN", "COUNSELOR"],
    section: "Operations",
    children: [
      {
        id: "financial-fees",
        name: "Fees & Payments",
        href: "/financial",
        roles: ["ADMIN", "COUNSELOR"],
        excludePrefixes: ["/financial/office-expenses"],
      },
      {
        id: "office-expenses",
        name: "Office Expenses",
        href: "/financial/office-expenses",
        roles: ["ADMIN", "COUNSELOR"],
      },
    ],
  },
  {
    id: "student-financial",
    name: "Financial Status",
    href: "/financial",
    icon: "financial",
    roles: ["STUDENT"],
    section: "Operations",
  },
  {
    id: "inventory-group",
    name: "Inventory",
    icon: "inventory",
    roles: ["ADMIN", "COUNSELOR"],
    section: "Operations",
    children: [
      {
        id: "inventory-all",
        name: "All Inventory",
        href: "/inventory",
        roles: ["ADMIN", "COUNSELOR"],
        excludePrefixes: ["/inventory/add"],
      },
      {
        id: "inventory-add",
        name: "Add Item",
        href: "/inventory/add",
        roles: ["ADMIN", "COUNSELOR"],
        exact: true,
      },
    ],
  },
  {
    id: "reports",
    name: "Reports",
    href: "/reports",
    icon: "reports",
    roles: ["ADMIN"],
    section: "Operations",
  },
  {
    id: "workflows",
    name: "Workflows",
    href: "/workflows",
    icon: "workflows",
    roles: ["ADMIN", "COUNSELOR"],
    section: "Operations",
  },

  // 4. Communication
  {
    id: "messages",
    name: "Messages",
    href: "/messages",
    icon: "messages",
    roles: ["SUPERADMIN", "ADMIN", "COUNSELOR", "TEACHER", "STUDENT", "EMPLOYEE"],
    section: "Communication",
    badgeKey: "messages",
  },
  {
    id: "notifications",
    name: "Notifications",
    href: "/notifications",
    icon: "notifications",
    roles: ["SUPERADMIN", "ADMIN", "COUNSELOR", "TEACHER", "STUDENT", "EMPLOYEE"],
    section: "Communication",
    badgeKey: "notifications",
  },

  // 5. Admin
  {
    id: "team-group",
    name: "Team & HR",
    icon: "team",
    roles: ["ADMIN"],
    section: "Admin",
    children: [
      {
        id: "employees",
        name: "Employees",
        href: "/admin/employees",
        roles: ["ADMIN"],
      },
      {
        id: "teachers-admin",
        name: "Teachers & Payroll",
        href: "/admin/teachers",
        roles: ["ADMIN"],
      },
      {
        id: "users",
        name: "User Accounts",
        href: "/users",
        roles: ["ADMIN"],
      },
    ],
  },
  {
    id: "system-group",
    name: "System Setup",
    icon: "settings",
    roles: ["ADMIN"],
    section: "Admin",
    children: [
      {
        id: "year-management",
        name: "Year Management",
        href: "/admin/year-management",
        roles: ["ADMIN"],
      },
      {
        id: "settings",
        name: "Consultancy Settings",
        href: "/settings",
        roles: ["ADMIN"],
      },
    ],
  },
  {
    id: "consultancies-group",
    name: "Consultancies",
    icon: "consultancies",
    roles: ["SUPERADMIN"],
    section: "Admin",
    children: [
      {
        id: "superadmin-approvals",
        name: "Approvals & Overview",
        href: "/superadmin/consultancies",
        roles: ["SUPERADMIN"],
      },
      {
        id: "manage-consultancies",
        name: "Manage Consultancies",
        href: "/admin/consultancies",
        roles: ["SUPERADMIN"],
      },
    ],
  },
  {
    id: "database",
    name: "Database Viewer",
    href: "/superadmin/database",
    icon: "database",
    roles: ["SUPERADMIN"],
    section: "Admin",
  },
]

const ROLE_BOTTOM_TABS: Record<string, BottomTabItem[]> = {
  ADMIN: [
    { id: "home", name: "Home", href: "/dashboard", icon: "dashboard" },
    { id: "students", name: "Students", href: "/students", icon: "students" },
    { id: "pipeline", name: "Pipeline", href: "/pipeline", icon: "admissions" },
    { id: "finance", name: "Finance", href: "/financial", icon: "financial" },
  ],
  COUNSELOR: [
    { id: "home", name: "Home", href: "/dashboard", icon: "dashboard" },
    { id: "students", name: "Students", href: "/students", icon: "students" },
    { id: "pipeline", name: "Pipeline", href: "/pipeline", icon: "admissions" },
    { id: "tasks", name: "Tasks", href: "/counselor-todos", icon: "tasks" },
  ],
  STUDENT: [
    { id: "home", name: "Home", href: "/dashboard", icon: "dashboard" },
    { id: "tasks", name: "To-Dos", href: "/student-todos", icon: "tasks" },
    { id: "docs", name: "Docs", href: "/documents", icon: "documents" },
    {
      id: "messages",
      name: "Messages",
      href: "/messages",
      icon: "messages",
      badgeKey: "messages",
    },
  ],
  TEACHER: [
    { id: "home", name: "Home", href: "/dashboard", icon: "dashboard" },
    { id: "classes", name: "Classes", href: "/teacher/classes", icon: "teaching" },
    { id: "progress", name: "Progress", href: "/teacher/progress", icon: "progress" },
    { id: "interviews", name: "Interviews", href: "/teacher/interviews", icon: "messages" },
  ],
  SUPERADMIN: [
    { id: "home", name: "Home", href: "/dashboard", icon: "dashboard" },
    {
      id: "approvals",
      name: "Approvals",
      href: "/superadmin/consultancies",
      icon: "consultancies",
    },
    {
      id: "manage",
      name: "Consultancies",
      href: "/admin/consultancies",
      icon: "admissions",
    },
    { id: "database", name: "Database", href: "/superadmin/database", icon: "database" },
  ],
  EMPLOYEE: [
    { id: "home", name: "Home", href: "/dashboard", icon: "dashboard" },
    {
      id: "messages",
      name: "Messages",
      href: "/messages",
      icon: "messages",
      badgeKey: "messages",
    },
    {
      id: "notifications",
      name: "Alerts",
      href: "/notifications",
      icon: "notifications",
      badgeKey: "notifications",
    },
    { id: "profile", name: "Profile", href: "/profile", icon: "profile" },
  ],
}

export function isRouteActive(
  pathname: string | null,
  href: string,
  options?: { exact?: boolean; excludePrefixes?: string[] }
): boolean {
  if (!pathname) return false
  if (options?.excludePrefixes?.some((prefix) => pathname.startsWith(prefix))) {
    return false
  }
  if (options?.exact) {
    return pathname === href
  }
  return pathname === href || pathname.startsWith(href + "/")
}

export function getGroupedNavigation(role: string) {
  const filtered = NAVIGATION_ITEMS.filter((item) => item.roles.includes(role))
    .map((item) => {
      if (!item.children) return item
      const children = item.children.filter((child) => child.roles.includes(role))
      return { ...item, children }
    })
    .filter((item) => !item.children || item.children.length > 0)

  const grouped: Record<string, NavItem[]> = {}
  for (const section of NAV_SECTIONS_ORDER) {
    const items = filtered.filter((item) => item.section === section)
    if (items.length > 0) {
      grouped[section] = items
    }
  }
  return grouped
}

export function getBottomTabs(role: string): BottomTabItem[] {
  return ROLE_BOTTOM_TABS[role] || ROLE_BOTTOM_TABS.EMPLOYEE
}

export function getPageTitle(pathname: string | null, role: string): string {
  if (!pathname) return "SakuraPro"
  if (pathname.startsWith("/profile")) return "Profile Settings"
  if (pathname.startsWith("/settings")) return "Consultancy Settings"

  const grouped = getGroupedNavigation(role)
  for (const items of Object.values(grouped)) {
    for (const item of items) {
      if (item.children) {
        for (const child of item.children) {
          if (
            isRouteActive(pathname, child.href, {
              exact: child.exact,
              excludePrefixes: child.excludePrefixes,
            })
          ) {
            return child.name
          }
        }
      } else if (
        item.href &&
        isRouteActive(pathname, item.href, { exact: item.exact })
      ) {
        return item.name
      }
    }
  }

  return "SakuraPro"
}
