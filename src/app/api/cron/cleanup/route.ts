import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { files } from '@/lib/db/schema';
import { lt } from 'drizzle-orm';
import { deleteFileFromR2 } from '@/lib/r2';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const now = new Date();
    
    const expiredFiles = await db.query.files.findMany({
      where: lt(files.expiresAt, now),
    });

    let deletedCount = 0;
    let errors = 0;

    for (const file of expiredFiles) {
      try {
        await deleteFileFromR2(file.filePath);
        
        await db.delete(files).where(lt(files.expiresAt, now));
        
        deletedCount++;
      } catch (error) {
        console.error(`Failed to delete file ${file.id}:`, error);
        errors++;
      }
    }

    const summary = {
      timestamp: now.toISOString(),
      totalExpiredFiles: expiredFiles.length,
      deletedCount,
      errors,
      message: `Cleanup completed: ${deletedCount} files deleted, ${errors} errors`,
    };

    console.log('File cleanup summary:', summary);

    return NextResponse.json(summary);
  } catch (error) {
    console.error('Cleanup cron job error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}