import { auth } from '@clerk/nextjs/server';
import { db } from './db';
import { users } from './db/schema';
import { eq } from 'drizzle-orm';

export async function getCurrentUser() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  try {
    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, userId),
    });

    return user;
  } catch (error) {
    console.error('Database error in getCurrentUser:', error);
    console.log('Database URL configured:', !!process.env.DATABASE_URL);
    console.log('DATABASE_URL starts with postgresql:', process.env.DATABASE_URL?.startsWith('postgresql'));
    
    // Return null if database isn't set up yet
    return null;
  }
}

export async function requireAuth() {
  const user = await getCurrentUser();
  
  if (!user) {
    throw new Error('Database not configured or user not found');
  }

  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  
  if (!user) {
    throw new Error('User not found in database');
  }
  
  if (user.role !== 'admin') {
    throw new Error(`Admin access required. Current role: ${user.role}`);
  }

  return user;
}

export async function createUserFromClerk(clerkUser: {
  id: string;
  emailAddresses: Array<{ emailAddress: string }>;
  firstName?: string | null;
  lastName?: string | null;
}) {
  const email = clerkUser.emailAddresses[0]?.emailAddress;
  const name = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || email;

  const [user] = await db.insert(users).values({
    clerkId: clerkUser.id,
    email,
    name,
    role: 'client',
  }).returning();

  return user;
}