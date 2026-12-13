"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { User, MapPin, FileText, Users, School, AlertCircle, Mail, Shield, CreditCard, Book, ArrowLeft, Edit } from "lucide-react"

interface JapaneseClass {
  id: string
  name: string
  level: string
  consultancyId: string
  description?: string
}

interface ClassEnrollment {
  id: string
  classId: string
  scheduleId: string
  class: JapaneseClass
  schedule: {
    id: string
    dayOfWeek: number
    startTime: string
    endTime: string
    room?: string
  }
  enrolledAt: string
  isActive: boolean
}

interface Student {
  id: string
  name: string
  passportNumber: string
  dateOfBirth: string
  phone: string
  address: string
  education: string
  japaneseLanguageLevel: string
  intake: string
  visaStatus: string
  category?: string
  email?: string
  userId?: string
  hasLoginAccess?: boolean
  loginSentAt?: string
  createdAt: string
  updatedAt: string
  documents: Document[]
  sponsors: Sponsor[]
  applications: Application[]
}

interface Document {
  id: string
  type: string
  status: string
  fileName?: string
  notes?: string
}

interface Sponsor {
  id: string
  name: string
  relation: string
  income?: string
  bankBalance?: string
}

interface Application {
  id: string
  status?: string
  notes?: string
  school: {
    id: string
    name: string
    address?: string
    website?: string
  }
}

const VISA_STAGES = [
  { key: "NEW_LEAD", label: "New Lead", color: "bg-gray-100 text-gray-800" },
  { key: "DOCS_PENDING", label: "Documents Pending", color: "bg-yellow-100 text-yellow-800" },
  { key: "DOCS_VERIFIED", label: "Documents Verified", color: "bg-blue-100 text-blue-800" },
  { key: "SENT_TO_JAPAN", label: "Sent to Japan", color: "bg-purple-100 text-purple-800" },
  { key: "COE_APPLIED", label: "COE Applied", color: "bg-indigo-100 text-indigo-800" },
  { key: "COE_APPROVED", label: "COE Approved", color: "bg-green-100 text-green-800" },
  { key: "VISA_APPLIED", label: "Visa Applied", color: "bg-orange-100 text-orange-800" },
  { key: "VISA_APPROVED", label: "Visa Approved", color: "bg-emerald-100 text-emerald-800" },
  { key: "REJECTED", label: "Rejected", color: "bg-red-100 text-red-800" },
]

const visaStatusColors = VISA_STAGES.reduce((acc, stage) => {
  acc[stage.key] = stage.color
  return acc
}, {} as Record<string, string>)

const formatTime = (time: string) => {
  const [hour, minute] = time.split(':')
  const hourNum = parseInt(hour)
  const ampm = hourNum >= 12 ? 'PM' : 'AM'
  const displayHour = hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum
  return `${displayHour}:${minute} ${ampm}`
}

const getDayName = (dayOfWeek: number) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return days[dayOfWeek]
}

export default function StudentViewPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const studentId = params.id as string

  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showAccountModal, setShowAccountModal] = useState(false)
  const [activeSection, setActiveSection] = useState<"all" | "info" | "documents" | "applications" | "sponsors">("all")
  const [accountFormData, setAccountFormData] = useState({
    email: "",
    password: "",
    confirmPassword: ""
  })

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
      return
    }

    if (status === "authenticated" && studentId) {
      fetchStudentData(studentId)
    }
  }, [status, router, studentId])

  const fetchStudentData = async (id: string) => {
    try {
      setLoading(true)
      setError("")

      const response = await fetch(`/api/students/${id}`)
      if (!response.ok) {
        throw new Error("Student not found")
      }

      const data = await response.json()
      setStudent(data)
    } catch (error) {
      console.error("Error fetching student:", error)
      setError(error instanceof Error ? error.message : "Failed to load student")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAccount = async () => {
    if (!student?.email) {
      alert("Student email is required to create account")
      return
    }

    try {
      const response = await fetch(`/api/students/${studentId}/create-account`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}), // No password needed - will be sent via email
      })

      if (!response.ok) {
        throw new Error("Failed to create account")
      }

      const result = await response.json()
      
      // Refresh student data
      await fetchStudentData(studentId)
      setShowAccountModal(false)
      
      // Show enhanced success message with visa status update information
      let message = `Student account created successfully! Welcome email has been sent to ${student.email} with password setup instructions.`
      
      if (result.automaticStatusChange) {
        message += `\n\n📋 Visa status automatically updated from "${result.previousVisaStatus}" to "${result.visaStatusUpdated}" since the student now has login access.`
      }
      
      alert(message)
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to create account")
    }
  }

  const handleRevokeAccess = async () => {
    if (!confirm("Are you sure you want to revoke this student's login access?")) {
      return
    }

    try {
      const response = await fetch(`/api/students/${studentId}/create-account`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to revoke access")
      }

      // Refresh student data
      await fetchStudentData(studentId)
      
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to revoke access")
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading student details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <div className="text-xl font-semibold text-gray-900 mb-2">Error</div>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            href="/students"
            className="inline-flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            ← Back to Students
          </Link>
        </div>
      </div>
    )
  }

  if (!student) {
    return null
  }

  const verifiedDocsCount = student.documents.filter((doc) => doc.status === "VERIFIED").length
  const visaLabel = VISA_STAGES.find((stage) => stage.key === student.visaStatus)?.label || student.visaStatus

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-3.5 sm:space-y-5">
      {/* Minimalist Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/students"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Students</span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href={`/students/${student.id}/edit`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-medium rounded-lg hover:bg-gray-50"
          >
            <Edit className="w-3.5 h-3.5 text-gray-500" />
            <span>Edit</span>
          </Link>
          <Link
            href={`/students/${student.id}/documents`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-medium rounded-lg hover:bg-gray-50"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-500" />
            <span>Docs</span>
          </Link>
          {student.hasLoginAccess ? (
            <button
              type="button"
              onClick={handleRevokeAccess}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-lg hover:bg-red-100"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Revoke Access</span>
              <span className="xs:hidden">Revoke</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAccountModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Create Account</span>
              <span className="xs:hidden">Account</span>
            </button>
          )}
        </div>
      </div>

      {/* Minimalist Profile Header Card */}
      <div className="bg-white border border-gray-200/90 rounded-xl p-3.5 sm:p-5 flex items-center gap-3 sm:gap-4">
        <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-base sm:text-xl shrink-0">
          {student.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base sm:text-xl font-bold text-gray-900 truncate">
              {student.name}
            </h1>
            <span
              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold ${
                visaStatusColors[student.visaStatus] || "bg-gray-100 text-gray-800"
              }`}
            >
              {visaLabel}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500 mt-1">
            <span className="inline-flex items-center gap-1">
              <Book className="w-3.5 h-3.5 text-gray-400" />
              {student.passportNumber}
            </span>
            {student.email && (
              <span className="inline-flex items-center gap-1 truncate">
                <Mail className="w-3.5 h-3.5 text-gray-400" />
                {student.email}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Compact 2x2 / 4-Col KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        <div className="bg-white rounded-xl border border-gray-200/80 p-3 sm:p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-medium text-gray-500">Visa Stage</span>
            <FileText className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">{visaLabel}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 p-3 sm:p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-medium text-gray-500">Documents</span>
            <FileText className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-base sm:text-xl font-bold text-gray-900">
            {verifiedDocsCount}/{student.documents.length}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 p-3 sm:p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-medium text-gray-500">Applications</span>
            <School className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-base sm:text-xl font-bold text-gray-900">
            {student.applications.length}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 p-3 sm:p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-medium text-gray-500">Sponsors</span>
            <Users className="w-4 h-4 text-orange-500" />
          </div>
          <p className="text-base sm:text-xl font-bold text-gray-900">
            {student.sponsors.length}
          </p>
        </div>
      </div>

      {/* Mobile Section Filter Pills */}
      <div className="lg:hidden bg-white border border-gray-200/80 rounded-xl p-1 flex items-center gap-1 overflow-x-auto no-scrollbar">
        {[
          { key: "all", label: "All" },
          { key: "info", label: "Profile" },
          { key: "documents", label: `Documents (${student.documents.length})` },
          { key: "applications", label: `Schools (${student.applications.length})` },
          ...(student.sponsors.length > 0
            ? [{ key: "sponsors", label: `Sponsors (${student.sponsors.length})` }]
            : []),
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() =>
              setActiveSection(
                tab.key as "all" | "info" | "documents" | "applications" | "sponsors"
              )
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeSection === tab.key
                ? "bg-indigo-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Left Column: Personal Info & Sponsors */}
        <div className="lg:col-span-1 space-y-4">
          {(activeSection === "all" || activeSection === "info") && (
            <div className="bg-white rounded-xl border border-gray-200/90 p-3.5 sm:p-5">
              <h2 className="text-sm sm:text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-600" />
                Personal Information
              </h2>

              <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs sm:text-sm">
                <div className="col-span-2">
                  <span className="text-[11px] font-medium text-gray-400 block">Full Name</span>
                  <span className="text-gray-900 font-medium">{student.name}</span>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-gray-400 block">Passport</span>
                  <span className="text-gray-900">{student.passportNumber}</span>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-gray-400 block">Date of Birth</span>
                  <span className="text-gray-900">
                    {new Date(student.dateOfBirth).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-gray-400 block">Phone</span>
                  <span className="text-gray-900">{student.phone}</span>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-gray-400 block">JLPT Level</span>
                  <span className="text-gray-900">{student.japaneseLanguageLevel}</span>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-gray-400 block">Intake</span>
                  <span className="text-gray-900">{student.intake}</span>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-gray-400 block">Education</span>
                  <span className="text-gray-900">{student.education}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[11px] font-medium text-gray-400 block">Email</span>
                  <span className="text-gray-900 break-all">{student.email || "Not provided"}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[11px] font-medium text-gray-400 block">Address</span>
                  <span className="text-gray-900">{student.address}</span>
                </div>
                {student.category && (
                  <div className="col-span-2">
                    <span className="text-[11px] font-medium text-gray-400 block">Category</span>
                    <span className="text-gray-900">{student.category}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {student.sponsors.length > 0 &&
            (activeSection === "all" || activeSection === "sponsors") && (
              <div className="bg-white rounded-xl border border-gray-200/90 p-3.5 sm:p-5">
                <h2 className="text-sm sm:text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  Sponsors ({student.sponsors.length})
                </h2>

                <div className="space-y-2.5">
                  {student.sponsors.map((sponsor) => (
                    <div
                      key={sponsor.id}
                      className="border-l-2 border-indigo-500 pl-3 py-0.5 text-xs sm:text-sm"
                    >
                      <div className="font-semibold text-gray-900">
                        {sponsor.name}{" "}
                        <span className="text-gray-500 font-normal">({sponsor.relation})</span>
                      </div>
                      {(sponsor.income || sponsor.bankBalance) && (
                        <div className="text-xs text-gray-500 mt-0.5">
                          {sponsor.income && `Income: ${sponsor.income}`}
                          {sponsor.income && sponsor.bankBalance && " • "}
                          {sponsor.bankBalance && `Balance: ${sponsor.bankBalance}`}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>

        {/* Right Column: Documents & Applications */}
        <div className="lg:col-span-2 space-y-4">
          {(activeSection === "all" || activeSection === "documents") && (
            <div className="bg-white rounded-xl border border-gray-200/90 p-3.5 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm sm:text-base font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  Documents ({verifiedDocsCount}/{student.documents.length})
                </h2>
                <Link
                  href={`/students/${student.id}/documents`}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Manage →
                </Link>
              </div>

              {student.documents.length === 0 ? (
                <p className="text-xs text-gray-500 py-3">No documents recorded.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {student.documents.map((document) => (
                    <div
                      key={document.id}
                      className="border border-gray-200/80 rounded-lg px-3 py-2.5 bg-gray-50/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                          {document.type}
                        </span>
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                            document.status === "VERIFIED"
                              ? "bg-green-100 text-green-800"
                              : document.status === "UPLOADED"
                                ? "bg-blue-100 text-blue-800"
                                : document.status === "REJECTED"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {document.status}
                        </span>
                      </div>

                      {document.fileName && (
                        <p className="text-[11px] text-gray-500 truncate mt-1">
                          {document.fileName}
                        </p>
                      )}
                      {document.notes && (
                        <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                          {document.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {student.applications.length > 0 &&
            (activeSection === "all" || activeSection === "applications") && (
              <div className="bg-white rounded-xl border border-gray-200/90 p-3.5 sm:p-5">
                <h2 className="text-sm sm:text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <School className="w-4 h-4 text-indigo-600" />
                  School Applications ({student.applications.length})
                </h2>

                <div className="space-y-2.5">
                  {student.applications.map((application) => (
                    <div
                      key={application.id}
                      className="border border-gray-200/80 rounded-lg p-3 bg-gray-50/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                          {application.school.name}
                        </h3>
                        {application.status && (
                          <span className="inline-flex px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-[10px] font-semibold shrink-0">
                            {application.status}
                          </span>
                        )}
                      </div>

                      {application.school.address && (
                        <p className="text-xs text-gray-500 mt-1">
                          <MapPin className="w-3.5 h-3.5 inline mr-1" />
                          {application.school.address}
                        </p>
                      )}

                      {application.school.website && (
                        <a
                          href={application.school.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-xs font-medium text-indigo-600 hover:text-indigo-800 mt-1"
                        >
                          Visit Website →
                        </a>
                      )}

                      {application.notes && (
                        <p className="text-xs text-gray-600 mt-1.5">{application.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>

      {/* Create Account Modal */}
      {showAccountModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Create Student Account</h2>
            <p className="text-gray-600 mb-6">
              Send welcome email to <strong>{student?.name}</strong> at <strong>{student?.email}</strong> with password setup instructions.
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">What happens next:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Student receives welcome email immediately</li>
                    <li>• Email contains secure password setup link</li>
                    <li>• Student can set their own password</li>
                    <li>• Account becomes active after password setup</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowAccountModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateAccount}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Send Welcome Email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
