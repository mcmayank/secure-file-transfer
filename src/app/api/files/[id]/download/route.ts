import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { files, projects, projectMembers } from '@/lib/db/schema';
import { eq, and, or, gt } from 'drizzle-orm';
import { getPresignedDownloadUrl } from '@/lib/r2';

// Configure runtime for large file downloads
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes

interface DownloadRouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: DownloadRouteParams
) {
  try {
    const { id } = await params;
    const user = await requireAuth();

    const file = await db.query.files.findFirst({
      where: and(
        eq(files.id, id),
        gt(files.expiresAt, new Date())
      ),
      with: {
        project: {
          with: {
            members: true,
          },
        },
      },
    });

    if (!file) {
      return new NextResponse('File not found or expired', { status: 404 });
    }

    // Check if user has access to the project (admin, creator, original client, or member)
    const hasAccess = user.role === 'admin' ||
      file.project.clientId === user.id ||
      file.project.createdBy === user.id ||
      file.project.members.some(member => member.userId === user.id);

    if (!hasAccess) {
      return new NextResponse('Access denied', { status: 403 });
    }

    // Get the presigned URL and fetch the file content
    const downloadUrl = await getPresignedDownloadUrl(file.filePath, 300); // 5 minutes
    
    // Fetch the file from R2 using the presigned URL
    const response = await fetch(downloadUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch file from R2: ${response.status}`);
    }

    const fileData = await response.arrayBuffer();
    
    // Return the file with proper headers
    return new NextResponse(fileData, {
      status: 200,
      headers: {
        'Content-Type': file.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${file.filename}"`,
        'Content-Length': fileData.byteLength.toString(),
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}