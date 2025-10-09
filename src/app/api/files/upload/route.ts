import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { files, projects } from '@/lib/db/schema';
import { eq, and, or } from 'drizzle-orm';
import { uploadFileToR2, generateFileKey } from '@/lib/r2';
import { validateFile, sanitizeFilename } from '@/lib/validation';

// Configure runtime for large file uploads
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes

const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024; // 2GB

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const formData = await request.formData();
    
    const file = formData.get('file') as File | null;
    const projectId = formData.get('projectId') as string;

    if (!file || !projectId) {
      return new NextResponse('Missing file or project ID', { status: 400 });
    }

    const validation = validateFile(file);
    if (!validation.isValid) {
      return new NextResponse(validation.error, { status: 400 });
    }

    const project = await db.query.projects.findFirst({
      where: and(
        eq(projects.id, projectId),
        user.role === 'admin' 
          ? undefined 
          : or(eq(projects.clientId, user.id), eq(projects.createdBy, user.id))
      ),
    });

    if (!project) {
      return new NextResponse('Project not found', { status: 404 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const sanitizedFilename = sanitizeFilename(file.name);
    const fileKey = generateFileKey(projectId, sanitizedFilename);
    
    await uploadFileToR2(fileBuffer, fileKey, file.type);

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const [newFile] = await db.insert(files).values({
      projectId,
      filename: sanitizedFilename,
      fileSize: file.size,
      filePath: fileKey,
      mimeType: file.type,
      uploadedBy: user.id,
      expiresAt,
    }).returning();

    return NextResponse.json(newFile);
  } catch (error) {
    console.error('Upload error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}