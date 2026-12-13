import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/teacher/classes/[id] - Fetch specific class details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only TEACHER can view their class details
    if (session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params

    // Get teacher record
    const teacher = await prisma.teacher.findUnique({
      where: { userId: session.user.id },
    })

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 })
    }


    // Fetch the specific class with all details
    const classDetails = await prisma.japaneseClass.findFirst({
      where: {
        id,
        teacherId: teacher.id,
        consultancyId: session.user.consultancyId,
      },
      include: {
        schedules: {
          where: { isActive: true },
          orderBy: { dayOfWeek: 'asc' },
        },
        enrollments: {
          where: { isActive: true },
          include: {
            student: {
              select: {
                id: true,
                name: true,
                passportNumber: true,
                email: true,
              },
            },
          },
          orderBy: { enrolledAt: 'desc' },
        },
        _count: {
          select: {
            enrollments: {
              where: { isActive: true },
            },
          },
        },
      },
    })

    if (!classDetails) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 })
    }


    return NextResponse.json(classDetails)
  } catch (error) {
    console.error("=== GET TEACHER CLASS DETAILS ERROR ===")
    console.error("Error fetching class details:", error)
    return NextResponse.json(
      { error: "Failed to fetch class details" },
      { status: 500 }
    )
  }
}
