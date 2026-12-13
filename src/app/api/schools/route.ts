import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

// Validation schema for creating a school
const createSchoolSchema = z.object({
  name: z.string().min(1, "School name is required"),
  address: z.string().optional(),
  website: z.string().optional().transform(val => {
    // Allow empty string or valid URL
    if (!val || val.trim() === '') return null
    try {
      new URL(val)
      return val
    } catch {
      // If invalid URL, return null instead of throwing error
      return null
    }
  }),
  isPartner: z.boolean().optional(),
})

// GET - Fetch all schools for the consultancy
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only ADMIN and COUNSELOR can view schools
    if (session.user.role !== "ADMIN" && session.user.role !== "COUNSELOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const isPartner = searchParams.get('isPartner')
    

    const where: any = {
      consultancyId: session.user.consultancyId,
    }

    if (isPartner === 'true') {
      where.isPartner = true
    }
    

    const schools = await prisma.school.findMany({
      where,
      include: {
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })


    return NextResponse.json(schools)
  } catch (error) {
    console.error("Error fetching schools:", error)
    return NextResponse.json(
      { error: "Failed to fetch schools" },
      { status: 500 }
    )
  }
}

// POST - Create a new school
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only ADMIN can create schools
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden - Only ADMIN can create schools" }, { status: 403 })
    }

    const body = await request.json()
    
    const validatedData = createSchoolSchema.parse(body)

    // Check if school with same name already exists for this consultancy
    const existingSchool = await prisma.school.findFirst({
      where: {
        name: validatedData.name,
        consultancyId: session.user.consultancyId,
      },
    })

    if (existingSchool) {
      return NextResponse.json(
        { error: "A school with this name already exists" },
        { status: 400 }
      )
    }


    // Create the school
    const school = await prisma.school.create({
      data: {
        name: validatedData.name,
        address: validatedData.address || null,
        website: validatedData.website || null,
        isPartner: validatedData.isPartner || false,
        consultancyId: session.user.consultancyId,
      },
      include: {
        _count: {
          select: {
            applications: true,
          },
        },
      },
    })

    return NextResponse.json(school, { status: 201 })
  } catch (error) {
    console.error("Error creating school:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Database/Server error:", error)
    return NextResponse.json(
      { error: "Failed to create school" },
      { status: 500 }
    )
  }
}
