import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/notifications/unread-count - Get unread notification count
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    
    // Count unread notifications (status = SENT)
    const unreadCount = await prisma.notification.count({
      where: {
        recipientId: session.user.id,
        status: 'SENT'
      }
    })
    
    
    return NextResponse.json({ unreadCount })
    
  } catch (error) {
    console.error('Error in unread count:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error',
      unreadCount: 0 
    }, { status: 500 })
  }
}
