import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { projects, users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { validateProjectName } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    
    const { name, clientId } = await request.json();

    if (!name || !clientId) {
      return new NextResponse('Missing required fields', { status: 400 });
    }

    const nameValidation = validateProjectName(name);
    if (!nameValidation.isValid) {
      return new NextResponse(nameValidation.error, { status: 400 });
    }

    const client = await db.query.users.findFirst({
      where: eq(users.id, clientId),
    });

    if (!client || client.role !== 'client') {
      return new NextResponse('Invalid client', { status: 400 });
    }

    const [project] = await db.insert(projects).values({
      name,
      clientId,
      createdBy: admin.id,
    }).returning();

    return NextResponse.json(project);
  } catch (error) {
    console.error('Create project error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}