import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { projectMembers, projects } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

// Add a member to a project
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    
    // Only admins can add members
    if (user.role !== 'admin') {
      return new NextResponse('Unauthorized', { status: 403 });
    }

    const { projectId, userId } = await request.json();

    if (!projectId || !userId) {
      return new NextResponse('Missing projectId or userId', { status: 400 });
    }

    // Verify project exists
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, projectId),
    });

    if (!project) {
      return new NextResponse('Project not found', { status: 404 });
    }

    // Check if user is already a member
    const existingMember = await db.query.projectMembers.findFirst({
      where: and(
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, userId)
      ),
    });

    if (existingMember) {
      return new NextResponse('User is already a member', { status: 400 });
    }

    // Add the member
    const [newMember] = await db.insert(projectMembers).values({
      projectId,
      userId,
      addedBy: user.id,
    }).returning();

    return NextResponse.json(newMember);
  } catch (error) {
    console.error('Error adding project member:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}

// Remove a member from a project
export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth();
    
    // Only admins can remove members
    if (user.role !== 'admin') {
      return new NextResponse('Unauthorized', { status: 403 });
    }

    const { projectId, userId } = await request.json();

    if (!projectId || !userId) {
      return new NextResponse('Missing projectId or userId', { status: 400 });
    }

    // Remove the member
    const deleted = await db.delete(projectMembers)
      .where(and(
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, userId)
      ))
      .returning();

    if (deleted.length === 0) {
      return new NextResponse('Member not found', { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing project member:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}