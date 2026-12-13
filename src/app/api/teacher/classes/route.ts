import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Validation schema for creating a class
const createClassSchema = z.object({
  name: z.string().min(1, "Class name is required"),
  level: z.enum(["N5", "N4", "N3", "N2", "N1"]),
  description: z.string().optional(),
  maxStudents: z.number().min(1).max(50).default(20),
  schedules: z.array(z.object({
    dayOfWeek: z.number().min(0).max(6), // 0=Sunday to 6=Saturday
    startTime: z.string(), // HH:MM format
    endTime: z.string(),   // HH:MM format
    room: z.string().optional(),
  })).optional(),
})

// GET - Fetch teacher's classes
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only TEACHER can view their classes
    if (session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Get teacher record to get the correct teacherId
    const teacher = await prisma.teacher.findUnique({
      where: { userId: session.user.id },
    })

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 })
    }


    const classes = await prisma.japaneseClass.findMany({
      where: {
        teacherId: teacher.id, // Use teacher.id instead of session.user.id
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
              },
            },
          },
        },
        _count: {
          select: {
            enrollments: {
              where: { isActive: true },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })


    return NextResponse.json(classes)
  } catch (error) {
    console.error("=== TEACHER GET CLASSES ERROR ===")
    console.error("Error fetching classes:", error)
    return NextResponse.json(
      { error: "Failed to fetch classes" },
      { status: 500 }
    )
  }
}

// POST - Create a new class
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only TEACHER can create classes
    if (session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const validatedData = createClassSchema.parse(body)

    // Get teacher record
    const teacher = await prisma.teacher.findUnique({
      where: { userId: session.user.id },
    })

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 })
    }

    const newClass = await prisma.japaneseClass.create({
      data: {
        name: validatedData.name,
        level: validatedData.level,
        description: validatedData.description,
        maxStudents: validatedData.maxStudents,
        consultancyId: session.user.consultancyId,
        teacherId: teacher.id,
        schedules: validatedData.schedules ? {
          create: validatedData.schedules.map(schedule => ({
            dayOfWeek: schedule.dayOfWeek,
            startTime: new Date(`2000-01-01T${schedule.startTime}:00`),
            endTime: new Date(`2000-01-01T${schedule.endTime}:00`),
            room: schedule.room,
          })),
        } : undefined,
      },
      include: {
        schedules: true,
        enrollments: true,
      },
    })


    return NextResponse.json(newClass, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      )
    }

    console.error("=== TEACHER CREATE CLASS ERROR ===")
    console.error("Error creating class:", error)
    return NextResponse.json(
      { error: "Failed to create class" },
      { status: 500 }
    )
  }
}
