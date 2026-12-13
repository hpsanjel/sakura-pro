import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { createYearFilterForField } from "@/lib/year-filter"

// GET - Fetch student's own progress
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only STUDENT can view their own progress
    if (session.user.role !== 'STUDENT') {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Get student record
    const student = await prisma.student.findUnique({
      where: { userId: session.user.id },
    })

    if (!student) {
      return NextResponse.json({ error: "Student profile not found" }, { status: 404 })
    }


    // Get consultancy's selected year
    const consultancy = await prisma.consultancy.findUnique({
      where: { id: session.user.consultancyId },
      select: { selectedYear: true }
    })

    if (!consultancy) {
      return NextResponse.json({ error: "Consultancy not found" }, { status: 404 })
    }


    // Create year filter based on consultancy selected year
    const yearFilter = createYearFilterForField(consultancy.selectedYear, 'enrolledAt')

    // Fetch student's enrollments with progress
    const studentData = await prisma.student.findUnique({
      where: { id: student.id },
      select: {
        id: true,
        name: true,
        passportNumber: true,
        japaneseLanguageLevel: true,
        enrollments: {
          where: {
            isActive: true,
            ...yearFilter, // Apply year filter to enrolledAt
          },
          select: {
            id: true,
            class: {
              select: {
                id: true,
                name: true,
                level: true,
              },
            },
            progress: {
              orderBy: {
                assessmentDate: 'desc',
              },
            },
          },
          orderBy: {
            enrolledAt: 'desc',
          },
        },
      },
    })

    if (!studentData) {
      return NextResponse.json({ error: "Student data not found" }, { status: 404 })
    }


    return NextResponse.json(studentData)
  } catch (error) {
    console.error("=== STUDENT PROGRESS GET ERROR ===")
    console.error("Error fetching student progress:", error)
    return NextResponse.json(
      { error: "Failed to fetch student progress" },
      { status: 500 }
    )
  }
}
