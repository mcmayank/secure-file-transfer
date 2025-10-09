import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { clerkClient } from '@clerk/nextjs/server';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    
    const { email, firstName, lastName } = await request.json();

    if (!email || !firstName || !lastName) {
      return new NextResponse('Missing required fields', { status: 400 });
    }

    const client = await clerkClient();
    
    const invitation = await client.invitations.createInvitation({
      emailAddress: email,
      publicMetadata: {
        role: 'client',
      },
      redirectUrl: `${process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL}`,
    });

    return NextResponse.json({
      success: true,
      invitation: {
        id: invitation.id,
        emailAddress: invitation.emailAddress,
        status: invitation.status,
      }
    });
  } catch (error) {
    console.error('Create client error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}