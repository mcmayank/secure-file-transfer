import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Check if user already exists in our database
    const existingUser = await db.query.users.findFirst({
      where: eq(users.clerkId, userId),
    });

    if (existingUser) {
      return NextResponse.json(existingUser);
    }

    // Get user data from Clerk
    const clerkUser = await currentUser();
    
    if (!clerkUser) {
      return new NextResponse('Clerk user not found', { status: 404 });
    }

    // Create user in our database
    const email = clerkUser.emailAddresses[0]?.emailAddress;
    const name = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || email;

    const [newUser] = await db.insert(users).values({
      clerkId: userId,
      email,
      name,
      role: 'client',
    }).returning();

    return NextResponse.json(newUser);
  } catch (error) {
    console.error('User sync error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}