import { getCurrentUser } from '@/lib/auth';
import { auth } from '@clerk/nextjs/server';
import Link from 'next/link';

export default async function AdminTest() {
  const { userId } = await auth();
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Admin Access Test</h1>
        
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <div>
            <strong>Clerk User ID:</strong> {userId || 'Not found'}
          </div>
          <div>
            <strong>Database User:</strong> {user ? 'Found' : 'Not found'}
          </div>
          {user && (
            <>
              <div>
                <strong>Name:</strong> {user.name}
              </div>
              <div>
                <strong>Email:</strong> {user.email}
              </div>
              <div>
                <strong>Role:</strong> 
                <span className={`ml-2 px-2 py-1 rounded text-sm ${
                  user.role === 'admin' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {user.role}
                </span>
              </div>
              <div>
                <strong>Is Admin:</strong> {user.role === 'admin' ? '✅ Yes' : '❌ No'}
              </div>
            </>
          )}
        </div>

        <div className="mt-6 space-x-4">
          <Link 
            href="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Dashboard
          </Link>
          <Link 
            href="/admin"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md"
          >
            Try Admin Panel
          </Link>
        </div>
      </div>
    </div>
  );
}