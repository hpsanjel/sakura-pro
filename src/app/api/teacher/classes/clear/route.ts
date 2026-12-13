import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// DELETE /api/teacher/classes/clear - Delete all teacher's classes
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only TEACHER can clear their classes
    if (session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Get teacher record
    const teacher = await prisma.teacher.findUnique({
      where: { userId: session.user.id },
    })

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 })
    }


    // Delete all classes for this teacher
    const result = await prisma.japaneseClass.deleteMany({
      where: {
        teacherId: teacher.id,
        consultancyId: session.user.consultancyId,
      },
    })


    return NextResponse.json({ 
      message: `Successfully deleted ${result.count} classes`,
      deletedCount: result.count 
    })
  } catch (error) {
    console.error("=== CLEAR TEACHER CLASSES ERROR ===")
    console.error("Error clearing classes:", error)
    return NextResponse.json(
      { error: "Failed to clear classes" },
      { status: 500 }
    )
  }
}
