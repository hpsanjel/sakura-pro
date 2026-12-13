"use client"

import { useState, useEffect, useMemo } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Search,
  Eye,
  FileText,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  Mail,
  ArrowRight,
  RefreshCw,
  MoreVertical,
  ChevronDown,
  X,
} from "lucide-react"

interface PipelineStudent {
  id: string
  name: string
  passportNumber: string
  japaneseLanguageLevel: string
  intake: string
  visaStatus: string
  createdAt: string
  updatedAt: string
  documents: Array<{
    type: string
    status: string
  }>
}

interface PipelineData {
  pipeline: Record<string, PipelineStudent[]>
  stats: Record<string, number>
  totalStudents: number
}

const VISA_STAGES = [
  { key: "NEW_LEAD", label: "New Lead", color: "bg-gray-500", dot: "bg-gray-500", icon: User },
  { key: "DOCS_PENDING", label: "Documents Pending", color: "bg-amber-500", dot: "bg-amber-500", icon: Clock },
  { key: "DOCS_VERIFIED", label: "Documents Verified", color: "bg-blue-500", dot: "bg-blue-500", icon: CheckCircle },
  { key: "SENT_TO_JAPAN", label: "Sent to Japan", color: "bg-purple-500", dot: "bg-purple-500", icon: Mail },
  { key: "COE_APPLIED", label: "COE Applied", color: "bg-indigo-500", dot: "bg-indigo-500", icon: FileText },
  { key: "COE_APPROVED", label: "COE Approved", color: "bg-green-500", dot: "bg-green-500", icon: CheckCircle },
  { key: "VISA_APPLIED", label: "Visa Applied", color: "bg-orange-500", dot: "bg-orange-500", icon: FileText },
  { key: "VISA_APPROVED", label: "Visa Approved", color: "bg-emerald-500", dot: "bg-emerald-500", icon: CheckCircle },
  { key: "REJECTED", label: "Rejected", color: "bg-red-500", dot: "bg-red-500", icon: AlertCircle },
] as const

const STAGE_PREVIEW_LIMIT = 8

export default function PipelinePage() {
  const { status } = useSession()
  const router = useRouter()
  const [pipelineData, setPipelineData] = useState<PipelineData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updating, setUpdating] = useState<string | null>(null)
  const [showErrorModal, setShowErrorModal] = useState(false)
  const [modalError, setModalError] = useState("")
  const [modalErrors, setModalErrors] = useState<string[]>([])
  const [draggedStudent, setDraggedStudent] = useState<PipelineStudent | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStage, setSelectedStage] = useState("ALL")
  const [filterLevel, setFilterLevel] = useState("ALL")
  const [openMenuStudentId, setOpenMenuStudentId] = useState<string | null>(null)
  const [collapsedStages, setCollapsedStages] = useState<Record<string, boolean>>({})
  const [expandedStageLimits, setExpandedStageLimits] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (target && !target.closest('[data-pipeline-menu="true"]')) {
        setOpenMenuStudentId(null)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenuStudentId(null)
      }
    }
    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
      return
    }

    if (status === "authenticated") {
      fetchPipelineData()
    }
  }, [status, router])

  const fetchPipelineData = async () => {
    try {
      setLoading(true)
      setError("")

      const response = await fetch("/api/pipeline")
      if (!response.ok) {
        throw new Error("Failed to fetch pipeline data")
      }

      const data = await response.json()
      setPipelineData(data)
    } catch (err) {
      console.error("Error fetching pipeline data:", err)
      setError(err instanceof Error ? err.message : "Failed to load pipeline data")
    } finally {
      setLoading(false)
    }
  }

  const getNextStage = (currentStageKey: string) => {
    if (currentStageKey === "REJECTED") {
      return VISA_STAGES[0]
    }
    const progressionStages = VISA_STAGES.filter((s) => s.key !== "REJECTED")
    const currentIndex = progressionStages.findIndex((s) => s.key === currentStageKey)
    if (currentIndex >= 0 && currentIndex < progressionStages.length - 1) {
      return progressionStages[currentIndex + 1]
    }
    return null
  }

  const handleDragStart = (student: PipelineStudent) => {
    setDraggedStudent(student)
  }

  const handleDragEnd = () => {
    setDraggedStudent(null)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault()
    if (!draggedStudent) return
    updateStudentStatus(draggedStudent.id, targetStatus)
    setDraggedStudent(null)
  }

  const getStudentStats = (student: PipelineStudent) => {
    const totalDocs = 10
    const uploadedDocs = student.documents.filter((doc) => doc.status === "UPLOADED").length
    const progressPercentage = Math.min(100, Math.round((uploadedDocs / totalDocs) * 100))
    return { totalDocs, uploadedDocs, progressPercentage }
  }

  const updateStudentStatus = async (studentId: string, newStatus: string) => {
    try {
      setUpdating(studentId)

      const response = await fetch("/api/pipeline", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentId,
          visaStatus: newStatus,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        if (errorData.details && Array.isArray(errorData.details)) {
          setModalErrors(errorData.details)
          setModalError("Cannot update student status: Missing required documents")
          setShowErrorModal(true)
        } else {
          setModalError(errorData.error || "Failed to update student status")
          setModalErrors([])
          setShowErrorModal(true)
        }
        return
      }

      fetchPipelineData()
    } catch (err) {
      console.error("Error updating student status:", err)
      setModalError(err instanceof Error ? err.message : "Failed to update student status")
      setModalErrors([])
      setShowErrorModal(true)
    } finally {
      setUpdating(null)
    }
  }

  const toggleStageCollapse = (stageKey: string) => {
    setCollapsedStages((prev) => ({ ...prev, [stageKey]: !prev[stageKey] }))
  }

  const toggleStageExpandAll = (stageKey: string) => {
    setExpandedStageLimits((prev) => ({ ...prev, [stageKey]: !prev[stageKey] }))
  }

  const visibleStages = useMemo(() => {
    if (selectedStage === "ALL") return VISA_STAGES
    return VISA_STAGES.filter((s) => s.key === selectedStage)
  }, [selectedStage])

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="text-center max-w-sm">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <div className="text-base font-semibold text-gray-900 mb-1">
            Failed to load pipeline
          </div>
          <p className="text-xs text-gray-600 mb-4">{error}</p>
          <button
            type="button"
            onClick={fetchPipelineData}
            className="inline-flex items-center gap-1.5 bg-indigo-600 text-white text-xs font-semibold px-3.5 py-2 rounded-lg hover:bg-indigo-700"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-3.5 sm:space-y-4">
        {/* Minimalist Header Strip */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
              Visa Pipeline
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold shrink-0">
              {pipelineData?.totalStudents || 0}
            </span>
          </div>
          <button
            type="button"
            onClick={fetchPipelineData}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50"
            title="Refresh pipeline"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Search + Filter + Horizontal Stage Pills */}
        <div className="bg-white border border-gray-200/80 rounded-xl p-2.5 sm:p-3 space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search student name or passport..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-9 pl-9 pr-8 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex gap-2">
              <select
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                className="h-9 px-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Filter by stage"
              >
                <option value="ALL">All Stages</option>
                {VISA_STAGES.map((stage) => (
                  <option key={stage.key} value={stage.key}>
                    {stage.label} ({pipelineData?.pipeline[stage.key]?.length || 0})
                  </option>
                ))}
              </select>

              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="h-9 px-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Filter by language level"
              >
                <option value="ALL">All JLPT</option>
                <option value="N5">N5</option>
                <option value="N4">N4</option>
                <option value="N3">N3</option>
                <option value="N2">N2</option>
                <option value="N1">N1</option>
              </select>
            </div>
          </div>

          {/* Horizontal Scrollable Stage Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            <button
              type="button"
              onClick={() => setSelectedStage("ALL")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors ${
                selectedStage === "ALL"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All ({pipelineData?.totalStudents || 0})
            </button>
            {VISA_STAGES.map((stage) => {
              const count = pipelineData?.pipeline[stage.key]?.length || 0
              const isSelected = selectedStage === stage.key
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => setSelectedStage(isSelected ? "ALL" : stage.key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? "bg-white" : stage.dot
                    }`}
                  />
                  <span>
                    {stage.label} ({count})
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Pipeline Stage Containers */}
        <div
          className={`grid gap-3.5 sm:gap-4 ${
            selectedStage === "ALL"
              ? "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
              : "grid-cols-1"
          }`}
        >
          {visibleStages.map((stage) => {
            const stageStudents = pipelineData?.pipeline[stage.key] || []
            const query = searchTerm.trim().toLowerCase()
            const filteredStageStudents = stageStudents.filter((student) => {
              const matchesSearch =
                query === "" ||
                student.name.toLowerCase().includes(query) ||
                (student.passportNumber || "").toLowerCase().includes(query)
              const matchesLevel =
                filterLevel === "ALL" || student.japaneseLanguageLevel === filterLevel
              return matchesSearch && matchesLevel
            })

            const isCollapsed = Boolean(collapsedStages[stage.key])
            const showAllInStage =
              selectedStage !== "ALL" || Boolean(expandedStageLimits[stage.key])
            const displayedStudents = showAllInStage
              ? filteredStageStudents
              : filteredStageStudents.slice(0, STAGE_PREVIEW_LIMIT)
            const hiddenCount = filteredStageStudents.length - displayedStudents.length

            return (
              <div
                key={stage.key}
                className="bg-white rounded-xl border border-gray-200/90 shadow-2xs flex flex-col"
              >
                {/* Compact Stage Header */}
                <button
                  type="button"
                  onClick={() => toggleStageCollapse(stage.key)}
                  className={`w-full ${stage.color} text-white px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                    isCollapsed ? "rounded-xl" : "rounded-t-xl"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <stage.icon className="w-4 h-4 shrink-0" />
                    <h3 className="text-sm font-semibold truncate">{stage.label}</h3>
                    <span className="bg-white/25 px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0">
                      {filteredStageStudents.length}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                      isCollapsed ? "-rotate-90" : ""
                    }`}
                  />
                </button>

                {!isCollapsed && (
                  <div
                    className={`p-2.5 space-y-2 bg-gray-50/50 rounded-b-xl ${
                      selectedStage === "ALL" ? "min-h-[96px]" : "min-h-[160px]"
                    }`}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, stage.key)}
                  >
                    {filteredStageStudents.length === 0 ? (
                      <p className="text-xs text-gray-400 text-center py-5">
                        No students in this stage
                      </p>
                    ) : (
                      <>
                        <div
                          className={
                            selectedStage !== "ALL"
                              ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2"
                              : "space-y-2"
                          }
                        >
                          {displayedStudents.map((student) => {
                            const nextStage = getNextStage(stage.key)
                            const isMenuOpen = openMenuStudentId === student.id
                            const stats = getStudentStats(student)

                            return (
                              <div
                                key={student.id}
                                draggable
                                onDragStart={() => handleDragStart(student)}
                                onDragEnd={handleDragEnd}
                                className={`relative bg-white rounded-lg px-3 py-2.5 border border-gray-200/90 hover:border-indigo-200 hover:shadow-xs transition-all cursor-move ${
                                  draggedStudent?.id === student.id ? "opacity-50" : ""
                                } ${updating === student.id ? "animate-pulse" : ""} ${
                                  isMenuOpen ? "z-20 ring-1 ring-indigo-300" : ""
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <Link
                                    href={`/students/${student.id}`}
                                    className="text-sm font-semibold text-gray-900 hover:text-indigo-600 truncate"
                                  >
                                    {student.name}
                                  </Link>

                                  <div className="relative shrink-0" data-pipeline-menu="true">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setOpenMenuStudentId(isMenuOpen ? null : student.id)
                                      }}
                                      aria-haspopup="menu"
                                      aria-expanded={isMenuOpen}
                                      aria-label={`Pipeline actions for ${student.name}`}
                                      className={`p-1 rounded-md transition-colors ${
                                        isMenuOpen
                                          ? "bg-indigo-100 text-indigo-700"
                                          : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                                      }`}
                                    >
                                      <MoreVertical className="w-4 h-4" />
                                    </button>

                                    {isMenuOpen && (
                                      <div
                                        role="menu"
                                        className="absolute right-0 top-full mt-1 w-60 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-30"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <div className="px-3 py-1 border-b border-gray-100">
                                          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                            Pipeline Actions
                                          </p>
                                        </div>

                                        {nextStage ? (
                                          <button
                                            type="button"
                                            role="menuitem"
                                            disabled={updating === student.id}
                                            onClick={() => {
                                              setOpenMenuStudentId(null)
                                              updateStudentStatus(student.id, nextStage.key)
                                            }}
                                            className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs sm:text-sm font-medium text-indigo-700 hover:bg-indigo-50 transition-colors disabled:opacity-50"
                                          >
                                            <span className="flex items-center gap-2 min-w-0">
                                              <span
                                                className={`w-2 h-2 rounded-full shrink-0 ${nextStage.color}`}
                                              />
                                              <span className="truncate">
                                                Move to {nextStage.label}
                                              </span>
                                            </span>
                                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 shrink-0">
                                              {stage.key === "REJECTED" ? "Reopen" : "Next"}
                                              <ArrowRight className="w-3 h-3" />
                                            </span>
                                          </button>
                                        ) : (
                                          <div className="px-3 py-2 text-xs font-medium text-emerald-700 bg-emerald-50/70 flex items-center gap-2">
                                            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                                            <span>Final Stage ({stage.label})</span>
                                          </div>
                                        )}

                                        <div className="my-1 border-t border-gray-100" />

                                        <Link
                                          href={`/students/${student.id}`}
                                          role="menuitem"
                                          onClick={() => setOpenMenuStudentId(null)}
                                          className="flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm text-gray-700 hover:bg-gray-50"
                                        >
                                          <Eye className="w-3.5 h-3.5 text-gray-400" />
                                          <span>View Student Profile</span>
                                        </Link>

                                        <Link
                                          href={`/students/${student.id}/documents`}
                                          role="menuitem"
                                          onClick={() => setOpenMenuStudentId(null)}
                                          className="flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm text-gray-700 hover:bg-gray-50"
                                        >
                                          <FileText className="w-3.5 h-3.5 text-gray-400" />
                                          <span>Manage Documents</span>
                                        </Link>

                                        {stage.key !== "REJECTED" &&
                                          stage.key !== "VISA_APPROVED" && (
                                            <>
                                              <div className="my-1 border-t border-gray-100" />
                                              <button
                                                type="button"
                                                role="menuitem"
                                                disabled={updating === student.id}
                                                onClick={() => {
                                                  setOpenMenuStudentId(null)
                                                  updateStudentStatus(student.id, "REJECTED")
                                                }}
                                                className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-xs sm:text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                                              >
                                                <AlertCircle className="w-3.5 h-3.5" />
                                                <span>Move to Rejected</span>
                                              </button>
                                            </>
                                          )}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Compact Single-Line Meta + Docs Progress */}
                                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-gray-500">
                                  <span className="truncate">
                                    {student.passportNumber || "No passport"} •{" "}
                                    {student.japaneseLanguageLevel} • {student.intake}
                                  </span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="font-medium text-gray-600">
                                      {stats.uploadedDocs}/{stats.totalDocs}
                                    </span>
                                    <div className="w-10 bg-gray-200 rounded-full h-1.5">
                                      <div
                                        className="bg-indigo-500 h-1.5 rounded-full transition-all"
                                        style={{ width: `${stats.progressPercentage}%` }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>

                        {/* Scalability control for stages with many students */}
                        {selectedStage === "ALL" &&
                          filteredStageStudents.length > STAGE_PREVIEW_LIMIT && (
                            <div className="pt-1 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => toggleStageExpandAll(stage.key)}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-white border border-gray-200 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
                              >
                                {showAllInStage
                                  ? "Show fewer"
                                  : `Show ${hiddenCount} more`}
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedStage(stage.key)}
                                className="py-1.5 px-2.5 rounded-lg bg-white border border-gray-200 text-[11px] font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                              >
                                Focus stage
                              </button>
                            </div>
                          )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Validation Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-5 w-full max-w-md max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  Status Update Failed
                </h3>
                <p className="text-xs text-gray-500">Cannot update student status</p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-700 mb-3">{modalError}</p>

              {modalErrors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                  <h4 className="text-xs font-semibold text-red-900 mb-1.5">
                    Document Requirements:
                  </h4>
                  <ul className="space-y-1">
                    {modalErrors.map((errItem, index) => (
                      <li
                        key={index}
                        className="text-xs text-red-700 flex items-start gap-2"
                      >
                        <span className="w-1 h-1 bg-red-500 rounded-full mt-1.5 shrink-0" />
                        {errItem}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowErrorModal(false)}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-200 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  )
}
