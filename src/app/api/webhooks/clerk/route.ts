import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
  if (!webhookSecret) {
    throw new Error('CLERK_WEBHOOK_SECRET is not set');
  }

  const headerPayload = {
    'svix-id': req.headers.get('svix-id')!,
    'svix-timestamp': req.headers.get('svix-timestamp')!,
    'svix-signature': req.headers.get('svix-signature')!,
  };

  const payload = await req.text();
  const webhook = new Webhook(webhookSecret);

  let event: any;
  try {
    event = webhook.verify(payload, headerPayload);
  } catch (err) {
    console.error('Webhook verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  switch (event.type) {
    case 'user.created':
      await handleUserCreated(event.data as ClerkUserData);
      break;
    case 'user.updated':
      await handleUserUpdated(event.data as ClerkUserData);
      break;
    case 'user.deleted':
      await handleUserDeleted(event.data as ClerkUserData);
      break;
  }

  return NextResponse.json({ success: true });
}

interface ClerkUserData {
  id: string;
  email_addresses: Array<{ email_address: string }>;
  first_name?: string;
  last_name?: string;
}

async function handleUserCreated(userData: ClerkUserData) {
  const email = userData.email_addresses[0]?.email_address;
  const name = `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || email;

  await db.insert(users).values({
    clerkId: userData.id,
    email,
    name,
    role: 'client',
  });
}

async function handleUserUpdated(userData: ClerkUserData) {
  const email = userData.email_addresses[0]?.email_address;
  const name = `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || email;

  await db.update(users)
    .set({
      email,
      name,
      updatedAt: new Date(),
    })
    .where(eq(users.clerkId, userData.id));
}

async function handleUserDeleted(userData: ClerkUserData) {
  await db.delete(users).where(eq(users.clerkId, userData.id));
}