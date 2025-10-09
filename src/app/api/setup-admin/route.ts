import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

// SECURITY: This endpoint should only be used during initial setup
// Remove or secure this endpoint after setting up your first admin
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Check if any admin users already exist
    const existingAdmin = await db.query.users.findFirst({
      where: eq(users.role, 'admin'),
    });

    if (existingAdmin) {
      return new NextResponse('Admin user already exists', { status: 400 });
    }

    // Make the current user an admin
    const [updatedUser] = await db.update(users)
      .set({ role: 'admin' })
      .where(eq(users.clerkId, userId))
      .returning();

    if (!updatedUser) {
      return new NextResponse('User not found in database', { status: 404 });
    }

    return NextResponse.json({ 
      message: 'Successfully set as admin',
      user: updatedUser 
    });
  } catch (error) {
    console.error('Admin setup error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}