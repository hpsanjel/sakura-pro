"use client"

import { useState, useEffect, useMemo } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Users,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  Mail,
  FileText,
  LayoutList,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react"

interface Student {
  id: string
  name: string
  passportNumber: string
  dateOfBirth: string
  phone: string
  japaneseLanguageLevel: string
  intake: string
  visaStatus: string
  createdAt: string
  _count: {
    documents: number
    sponsors: number
    applications: number
  }
}

const visaStatusConfig: Record<
  string,
  { color: string; pill: string; label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  NEW_LEAD: {
    color: "bg-gray-500",
    pill: "bg-gray-100 text-gray-700",
    label: "New Lead",
    icon: User,
  },
  DOCS_PENDING: {
    color: "bg-amber-500",
    pill: "bg-amber-50 text-amber-700",
    label: "Docs Pending",
    icon: Clock,
  },
  DOCS_VERIFIED: {
    color: "bg-blue-500",
    pill: "bg-blue-50 text-blue-700",
    label: "Docs Verified",
    icon: CheckCircle,
  },
  SENT_TO_JAPAN: {
    color: "bg-purple-500",
    pill: "bg-purple-50 text-purple-700",
    label: "Sent to Japan",
    icon: Mail,
  },
  COE_APPLIED: {
    color: "bg-indigo-500",
    pill: "bg-indigo-50 text-indigo-700",
    label: "COE Applied",
    icon: FileText,
  },
  COE_APPROVED: {
    color: "bg-green-500",
    pill: "bg-green-50 text-green-700",
    label: "COE Approved",
    icon: CheckCircle,
  },
  VISA_APPLIED: {
    color: "bg-orange-500",
    pill: "bg-orange-50 text-orange-700",
    label: "Visa Applied",
    icon: Clock,
  },
  VISA_APPROVED: {
    color: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-700",
    label: "Visa Approved",
    icon: CheckCircle,
  },
  REJECTED: {
    color: "bg-red-500",
    pill: "bg-red-50 text-red-700",
    label: "Rejected",
    icon: AlertCircle,
  },
}

export default function StudentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("ALL")
  const [filterLevel, setFilterLevel] = useState("ALL")
  const [sortBy, setSortBy] = useState<"newest" | "name" | "intake">("newest")
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  const canManage =
    session?.user?.role === "ADMIN" || session?.user?.role === "COUNSELOR"

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
      return
    }

    if (
      status === "authenticated" &&
      session.user.role !== "ADMIN" &&
      session.user.role !== "COUNSELOR"
    ) {
      router.push("/dashboard")
      return
    }

    if (status === "authenticated") {
      fetchStudents()
    }
  }, [status, session, router])

  const fetchStudents = async () => {
    try {
      const response = await fetch("/api/students")
      if (!response.ok) {
        throw new Error("Failed to fetch students")
      }
      const data = await response.json()
      setStudents(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const deleteStudent = async (id: string) => {
    if (!confirm("Are you sure you want to delete this student?")) {
      return
    }

    try {
      const response = await fetch(`/api/students/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete student")
      }

      fetchStudents()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete student")
    }
  }

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: students.length }
    for (const s of students) {
      counts[s.visaStatus] = (counts[s.visaStatus] || 0) + 1
    }
    return counts
  }, [students])

  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    const filtered = students.filter((student) => {
      const matchesSearch =
        query === "" ||
        student.name.toLowerCase().includes(query) ||
        (student.passportNumber || "").toLowerCase().includes(query) ||
        (student.phone || "").toLowerCase().includes(query)

      const matchesStatus =
        filterStatus === "ALL" || student.visaStatus === filterStatus
      const matchesLevel =
        filterLevel === "ALL" || student.japaneseLanguageLevel === filterLevel

      return matchesSearch && matchesStatus && matchesLevel
    })

    return filtered.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name)
      if (sortBy === "intake") return (a.intake || "").localeCompare(b.intake || "")
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [students, searchTerm, filterStatus, filterLevel, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredStudents.slice(start, start + pageSize)
  }, [filteredStudents, currentPage, pageSize])

  const handleSearchChange = (val: string) => {
    setSearchTerm(val)
    setPage(1)
  }

  const handleStatusChange = (val: string) => {
    setFilterStatus(val)
    setPage(1)
  }

  const handleLevelChange = (val: string) => {
    setFilterLevel(val)
    setPage(1)
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-3.5 sm:space-y-4">
      {/* Minimalist Header Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
            Students
          </h1>
          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold shrink-0">
            {filteredStudents.length}
            {filteredStudents.length !== students.length ? ` / ${students.length}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center bg-white border border-gray-200 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "list"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-gray-400 hover:text-gray-700"
              }`}
              aria-label="List view"
              title="Compact List View"
            >
              <LayoutList className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "grid"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-gray-400 hover:text-gray-700"
              }`}
              aria-label="Grid view"
              title="Compact Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {canManage && (
            <Link
              href="/students/add"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs hover:shadow-md active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Student</span>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Compact Filters */}
      <div className="bg-white border border-gray-200/80 rounded-xl p-2.5 sm:p-3 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              className="w-full h-9 pl-9 pr-8 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500"
              placeholder="Search name, passport, or phone..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 sm:flex gap-2">
            <select
              className="h-9 px-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={filterStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              aria-label="Filter by visa status"
            >
              <option value="ALL">All Status</option>
              {Object.entries(visaStatusConfig).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>

            <select
              className="h-9 px-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={filterLevel}
              onChange={(e) => handleLevelChange(e.target.value)}
              aria-label="Filter by language level"
            >
              <option value="ALL">All JLPT</option>
              <option value="N5">N5</option>
              <option value="N4">N4</option>
              <option value="N3">N3</option>
              <option value="N2">N2</option>
              <option value="N1">N1</option>
            </select>

            <select
              className="h-9 px-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as "newest" | "name" | "intake")
                setPage(1)
              }}
              aria-label="Sort students"
            >
              <option value="newest">Newest</option>
              <option value="name">Name A–Z</option>
              <option value="intake">Intake</option>
            </select>
          </div>
        </div>

        {/* Horizontal Scrollable Stage Filter Chips */}
        {students.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            <button
              type="button"
              onClick={() => handleStatusChange("ALL")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors ${
                filterStatus === "ALL"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All ({statusCounts.ALL || 0})
            </button>
            {Object.entries(visaStatusConfig).map(([key, cfg]) => {
              const count = statusCounts[key] || 0
              if (count === 0 && filterStatus !== key) return null
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleStatusChange(key)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors ${
                    filterStatus === key
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cfg.label} ({count})
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Students Empty / List / Grid */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <Users className="w-9 h-9 text-gray-300 mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-gray-900">
            {students.length === 0 ? "No students yet" : "No matching students"}
          </p>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            {students.length === 0
              ? "Add your first student to begin tracking."
              : "Try adjusting your search or filter criteria."}
          </p>
          {students.length === 0 && canManage && (
            <Link
              href="/students/add"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Add Student
            </Link>
          )}
        </div>
      ) : viewMode === "list" ? (
        /* High-Density Minimalist List View (scales smoothly to 100+ students) */
        <div className="bg-white border border-gray-200/90 rounded-xl divide-y divide-gray-100 overflow-hidden">
          {paginatedStudents.map((student) => {
            const statusCfg =
              visaStatusConfig[student.visaStatus] || visaStatusConfig.NEW_LEAD

            return (
              <div
                key={student.id}
                className="flex items-center justify-between gap-2.5 px-3 sm:px-4 py-2.5 hover:bg-gray-50/80 transition-colors"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-xs shrink-0">
                    {student.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/students/${student.id}`}
                        className="text-sm font-semibold text-gray-900 hover:text-indigo-600 truncate"
                      >
                        {student.name}
                      </Link>
                      <span
                        className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${statusCfg.pill}`}
                      >
                        {statusCfg.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-gray-500 truncate mt-0.5">
                      <span>{student.passportNumber || "No passport"}</span>
                      <span>•</span>
                      <span className="truncate">{student.phone}</span>
                      {student.japaneseLanguageLevel && (
                        <>
                          <span>•</span>
                          <span className="font-medium text-gray-700">
                            {student.japaneseLanguageLevel}
                          </span>
                        </>
                      )}
                      {student.intake && (
                        <>
                          <span className="hidden xs:inline">•</span>
                          <span className="hidden xs:inline">{student.intake}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Mobile status badge + compact icon actions */}
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <span
                    className={`sm:hidden inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusCfg.pill}`}
                  >
                    {statusCfg.label}
                  </span>

                  <Link
                    href={`/students/${student.id}`}
                    className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-colors"
                    title="View student"
                    aria-label={`View ${student.name}`}
                  >
                    <Eye className="w-4 h-4" />
                  </Link>

                  {canManage && (
                    <>
                      <Link
                        href={`/students/${student.id}/edit`}
                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                        title="Edit student"
                        aria-label={`Edit ${student.name}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteStudent(student.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                        title="Delete student"
                        aria-label={`Delete ${student.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Compact Minimalist Card Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {paginatedStudents.map((student) => {
            const statusCfg =
              visaStatusConfig[student.visaStatus] || visaStatusConfig.NEW_LEAD

            return (
              <div
                key={student.id}
                className="bg-white border border-gray-200/90 rounded-xl p-3.5 hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-xs shrink-0">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/students/${student.id}`}
                        className="text-sm font-semibold text-gray-900 hover:text-indigo-600 block truncate"
                      >
                        {student.name}
                      </Link>
                      <p className="text-xs text-gray-500 truncate">{student.phone}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${statusCfg.pill}`}
                  >
                    {statusCfg.label}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                  <span className="truncate">
                    {student.passportNumber} • {student.japaneseLanguageLevel} • {student.intake}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <Link
                      href={`/students/${student.id}`}
                      className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50"
                      title="View"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Link>
                    {canManage && (
                      <>
                        <Link
                          href={`/students/${student.id}/edit`}
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => deleteStudent(student.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {filteredStudents.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-gray-200/80 rounded-xl px-3 py-2 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <span>
              {(currentPage - 1) * pageSize + 1}–
              {Math.min(currentPage * pageSize, filteredStudents.length)} of{" "}
              {filteredStudents.length}
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
              className="px-2 py-1 bg-gray-50 border border-gray-200 rounded-md text-xs text-gray-700"
              aria-label="Students per page"
            >
              <option value={20}>20 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <span className="px-2 font-medium text-gray-800">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
