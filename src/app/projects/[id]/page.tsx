import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { projects, files, projectMembers, users } from '@/lib/db/schema';
import { eq, and, or, gt, inArray } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import FileUpload from '@/components/FileUpload';
import FileList from '@/components/FileList';
import ProjectMembersManager from '@/components/ProjectMembersManager';

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/sign-in');
  }

  // First, get the project
  const project = await db.query.projects.findFirst({
    where: eq(projects.id, id),
    with: {
      client: true,
      createdBy: true,
      members: {
        with: {
          user: true,
        },
      },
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

  // Check if user has access to this project
  const hasAccess = user.role === 'admin' ||
    project.createdBy.id === user.id ||
    project.clientId === user.id ||
    project.members.some(member => member.user.id === user.id);

  if (!hasAccess) {
    notFound();
  }

  // Get all users for the members manager (admin only)
  const allUsers = user.role === 'admin' 
    ? await db.select({
        id: users.id,
        name: users.name,
        email: users.email,
      }).from(users).where(eq(users.role, 'client'))
    : [];

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white/80 dark:bg-dark-bg/80 backdrop-blur-sm border-b border-foreground/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link 
                href="/dashboard"
                className="text-primary hover:text-primary/80 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <h1 className="text-xl font-semibold text-foreground">
                {project.name}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-foreground/70 hidden sm:block">
                Welcome, {user.name}
              </span>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm border border-foreground/10">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-foreground">Project Details</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="p-4 bg-white/30 dark:bg-dark-bg/30 rounded-xl">
                  <dt className="text-sm font-semibold text-foreground/80 mb-2 uppercase tracking-wide">Client</dt>
                  <dd className="text-foreground font-medium flex items-center">
                    <svg className="w-5 h-5 mr-2 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {project.client.name}
                  </dd>
                </div>
                <div className="p-4 bg-white/30 dark:bg-dark-bg/30 rounded-xl">
                  <dt className="text-sm font-semibold text-foreground/80 mb-2 uppercase tracking-wide">Created by</dt>
                  <dd className="text-foreground font-medium flex items-center">
                    <svg className="w-5 h-5 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {project.createdBy.name}
                  </dd>
                </div>
              </div>
              <div className="space-y-6">
                <div className="p-4 bg-white/30 dark:bg-dark-bg/30 rounded-xl">
                  <dt className="text-sm font-semibold text-foreground/80 mb-2 uppercase tracking-wide">Created</dt>
                  <dd className="text-foreground font-medium flex items-center">
                    <svg className="w-5 h-5 mr-2 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {new Date(project.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </dd>
                </div>
                <div className="p-4 bg-white/30 dark:bg-dark-bg/30 rounded-xl">
                  <dt className="text-sm font-semibold text-foreground/80 mb-2 uppercase tracking-wide">Active Files</dt>
                  <dd className="text-foreground font-medium flex items-center">
                    <svg className="w-5 h-5 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {project.files.length} files
                  </dd>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm border border-foreground/10">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground">Upload Files</h3>
              </div>
              <FileUpload projectId={project.id} />
            </div>

            {user.role === 'admin' && (
              <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm border border-foreground/10">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Manage Members</h3>
                </div>
                <ProjectMembersManager
                  projectId={project.id}
                  members={project.members.map(m => ({
                    id: m.id,
                    user: m.user,
                    addedAt: m.addedAt,
                  }))}
                  availableUsers={allUsers}
                  isAdmin={user.role === 'admin'}
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm border border-foreground/10">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  Project Files ({project.files.length})
                </h3>
              </div>
              <FileList files={project.files} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}