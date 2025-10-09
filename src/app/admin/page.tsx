import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import CreateClientForm from '@/components/CreateClientForm';
import CreateProjectForm from '@/components/CreateProjectForm';

export default async function AdminPage() {
  console.log('AdminPage: Starting admin page load');
  
  try {
    const adminUser = await requireAdmin();
    console.log('AdminPage: Admin check passed for user:', adminUser.email);
  } catch (error) {
    console.error('AdminPage: Admin access error:', error);
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md mx-auto">
          <div className="w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-4">Access Denied</h1>
          <p className="text-foreground/70 mb-8 leading-relaxed">
            {error instanceof Error ? error.message : 'You need admin privileges to access this page.'}
          </p>
          <Link
            href="/dashboard"
            className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-semibold transition-all hover:scale-105"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const [allUsers, allProjects] = await Promise.all([
    db.query.users.findMany({
      orderBy: (users, { desc }) => [desc(users.createdAt)],
    }),
    db.query.projects.findMany({
      with: {
        client: true,
        createdBy: true,
        files: {
          where: (files, { gt }) => gt(files.expiresAt, new Date()),
        },
      },
      orderBy: (projects, { desc }) => [desc(projects.createdAt)],
    }),
  ]);

  const clients = allUsers.filter(user => user.role === 'client');
  const admins = allUsers.filter(user => user.role === 'admin');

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
                Admin Panel
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-foreground mb-4">Admin Dashboard</h2>
            <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
              Manage clients, projects, and monitor system activity with comprehensive administrative controls
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-8">
            <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm border border-foreground/10">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-foreground">Create New Client</h2>
              </div>
              <CreateClientForm />
            </div>

            <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm border border-foreground/10">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-foreground">Create New Project</h2>
              </div>
              <CreateProjectForm clients={clients} />
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm border border-foreground/10">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-foreground">
                  Users ({allUsers.length})
                </h2>
              </div>
              <div className="space-y-6">
                <div className="pb-4 border-b border-foreground/10">
                  <h3 className="text-sm font-semibold text-foreground/80 mb-4 uppercase tracking-wide">
                    Admins ({admins.length})
                  </h3>
                  <div className="space-y-3">
                    {admins.map((admin) => (
                      <div key={admin.id} className="flex items-center justify-between p-3 bg-white/30 dark:bg-dark-bg/30 rounded-xl">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{admin.name}</p>
                          <p className="text-xs text-foreground/60">{admin.email}</p>
                        </div>
                        <span className="bg-primary/10 text-primary text-xs font-medium px-3 py-1 rounded-full">
                          Admin
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-semibold text-foreground/80 mb-4 uppercase tracking-wide">
                    Clients ({clients.length})
                  </h3>
                  <div className="space-y-3">
                    {clients.map((client) => (
                      <div key={client.id} className="flex items-center justify-between p-3 bg-white/30 dark:bg-dark-bg/30 rounded-xl">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{client.name}</p>
                          <p className="text-xs text-foreground/60">{client.email}</p>
                        </div>
                        <span className="bg-secondary/10 text-secondary text-xs font-medium px-3 py-1 rounded-full">
                          Client
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm border border-foreground/10">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-foreground">
                  Recent Projects ({allProjects.length})
                </h2>
              </div>
              <div className="space-y-4">
                {allProjects.slice(0, 5).map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="group block p-4 bg-white/30 dark:bg-dark-bg/30 rounded-xl hover:bg-white/50 dark:hover:bg-dark-bg/50 transition-all hover:scale-[1.02] border border-foreground/5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{project.name}</p>
                        <div className="flex items-center mt-1 text-xs text-foreground/60">
                          <svg className="w-4 h-4 mr-1 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {project.client.name}
                          <span className="mx-2">•</span>
                          <svg className="w-4 h-4 mr-1 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          {project.files.length} active files
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-foreground/50">
                          {new Date(project.createdAt).toLocaleDateString()}
                        </span>
                        <svg className="w-4 h-4 mt-1 text-primary group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                ))}
                {allProjects.length > 5 && (
                  <div className="text-center pt-4 border-t border-foreground/10">
                    <p className="text-sm text-foreground/60">
                      And {allProjects.length - 5} more projects...
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}