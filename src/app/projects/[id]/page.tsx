import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { projects, files } from '@/lib/db/schema';
import { eq, and, or, gt } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import FileUpload from '@/components/FileUpload';
import FileList from '@/components/FileList';

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/sign-in');
  }

  const project = await db.query.projects.findFirst({
    where: and(
      eq(projects.id, id),
      user.role === 'admin' 
        ? undefined 
        : or(eq(projects.clientId, user.id), eq(projects.createdBy, user.id))
    ),
    with: {
      client: true,
      createdBy: true,
      files: {
        where: gt(files.expiresAt, new Date()),
        with: {
          uploadedBy: true,
        },
        orderBy: (files, { desc }) => [desc(files.uploadedAt)],
      },
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link 
                href="/dashboard"
                className="text-blue-600 hover:text-blue-700"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <h1 className="text-xl font-semibold text-gray-900">
                {project.name}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {user.name}
              </span>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Project Details</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Client</dt>
                    <dd className="text-sm text-gray-900">{project.client.name}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Created by</dt>
                    <dd className="text-sm text-gray-900">{project.createdBy.name}</dd>
                  </div>
                </dl>
              </div>
              <div>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Created</dt>
                    <dd className="text-sm text-gray-900">
                      {new Date(project.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Active Files</dt>
                    <dd className="text-sm text-gray-900">{project.files.length}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Files</h3>
              <FileUpload projectId={project.id} />
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Project Files ({project.files.length})
              </h3>
              <FileList files={project.files} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}