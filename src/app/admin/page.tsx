import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { users, projects } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">{error instanceof Error ? error.message : 'You need admin privileges to access this page.'}</p>
          <Link
            href="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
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
                Admin Panel
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Client</h2>
              <CreateClientForm />
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Project</h2>
              <CreateProjectForm clients={clients} />
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Users ({allUsers.length})
              </h2>
              <div className="space-y-3">
                <div className="pb-3 border-b border-gray-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    Admins ({admins.length})
                  </h3>
                  {admins.map((admin) => (
                    <div key={admin.id} className="flex items-center justify-between py-2">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{admin.name}</p>
                        <p className="text-xs text-gray-500">{admin.email}</p>
                      </div>
                      <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                        Admin
                      </span>
                    </div>
                  ))}
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    Clients ({clients.length})
                  </h3>
                  {clients.map((client) => (
                    <div key={client.id} className="flex items-center justify-between py-2">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{client.name}</p>
                        <p className="text-xs text-gray-500">{client.email}</p>
                      </div>
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                        Client
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Recent Projects ({allProjects.length})
              </h2>
              <div className="space-y-3">
                {allProjects.slice(0, 5).map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="block p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{project.name}</p>
                        <p className="text-xs text-gray-500">
                          Client: {project.client.name} • {project.files.length} active files
                        </p>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </Link>
                ))}
                {allProjects.length > 5 && (
                  <p className="text-xs text-gray-500 text-center pt-2">
                    And {allProjects.length - 5} more projects...
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}