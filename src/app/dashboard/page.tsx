import { getCurrentUser } from '@/lib/auth';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { projects, users } from '@/lib/db/schema';
import { eq, or } from 'drizzle-orm';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { redirect } from 'next/navigation';
import UserSetup from '@/components/UserSetup';
import AdminSetup from '@/components/AdminSetup';

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }
  
  const user = await getCurrentUser();
  
  // If user is authenticated but not in database, show setup screen
  if (!user) {
    return <UserSetup />;
  }

  // Check if any admin exists
  const hasAdmin = await db.query.users.findFirst({
    where: eq(users.role, 'admin'),
  });

  const userProjects = await db.query.projects.findMany({
    where: user.role === 'admin' 
      ? undefined 
      : or(eq(projects.clientId, user.id), eq(projects.createdBy, user.id)),
    with: {
      client: true,
      createdBy: true,
      files: {
        where: (files, { gt }) => gt(files.expiresAt, new Date()),
      },
    },
    orderBy: (projects, { desc }) => [desc(projects.createdAt)],
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white/80 dark:bg-dark-bg/80 backdrop-blur-sm border-b border-foreground/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-foreground">
                Secure<span className="text-primary">Transfer</span>
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-foreground/70 hidden sm:block">
                Welcome, {user.name}
              </span>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                >
                  Admin Panel
                </Link>
              )}
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!hasAdmin && <AdminSetup />}
        
        <div className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-foreground mb-4">Your Projects</h2>
            <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
              {user.role === 'admin' 
                ? 'Manage all client projects and files with comprehensive admin controls' 
                : 'Access your project files and uploads in a secure environment'
              }
            </p>
          </div>
        </div>

        {userProjects.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-32 h-32 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <svg className="w-16 h-16 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-foreground mb-4">No projects yet</h3>
            <p className="text-foreground/70 text-lg max-w-md mx-auto leading-relaxed">
              {user.role === 'admin' 
                ? 'Create projects for your clients to start sharing files securely.' 
                : 'Contact your administrator to set up projects for you.'
              }
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {userProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group bg-white/50 dark:bg-dark-bg/50 rounded-2xl hover:bg-white dark:hover:bg-dark-bg transition-all hover:scale-105 hover:shadow-xl border border-foreground/10 p-8"
              >
                <div className="flex items-start justify-between mb-6">
                  <h3 className="text-xl font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                    {project.name}
                  </h3>
                  <span className="bg-primary/10 text-primary text-sm font-medium px-3 py-1 rounded-full">
                    {project.files.length} files
                  </span>
                </div>
                
                <div className="space-y-3 text-foreground/70">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="font-medium">Client:</span>
                    <span className="ml-2">{project.client.name}</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">Created:</span>
                    <span className="ml-2">{new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-foreground/10">
                  <div className="flex items-center text-primary font-medium group-hover:text-primary/80 transition-colors">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    View files
                    <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}