import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function Home() {
  const { userId } = await auth();

  // Redirect authenticated users to dashboard
  if (userId) {
    redirect('/dashboard');
  }

  const isDatabaseConfigured = process.env.DATABASE_URL && 
    process.env.DATABASE_URL !== 'postgresql://username:password@hostname/database' &&
    process.env.DATABASE_URL.includes('neon.tech');

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          {!isDatabaseConfigured && (
            <div className="bg-primary/10 border border-primary/20 text-primary px-6 py-4 rounded-lg mb-12 max-w-4xl mx-auto">
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div>
                  <strong className="font-semibold">Setup Required:</strong> Configure your DATABASE_URL in .env.local to enable full functionality.
                </div>
              </div>
            </div>
          )}
          
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-6xl md:text-7xl font-bold text-foreground mb-8 tracking-tight">
              Secure File
              <span className="block text-primary">Transfer</span>
            </h1>
            <p className="text-xl text-foreground/70 mb-12 max-w-2xl mx-auto leading-relaxed">
              Professional file sharing platform with automatic expiration, 
              client management, and enterprise-grade security controls.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <Link
                href="/sign-in"
                className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-lg font-semibold transition-all hover:scale-105 hover:shadow-lg"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="bg-transparent hover:bg-primary/5 text-primary border-2 border-primary px-8 py-4 rounded-lg font-semibold transition-all hover:scale-105"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Built for Security & Simplicity
            </h2>
            <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
              Everything you need to share files securely with clients, 
              with automatic cleanup and professional project management.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group text-center p-8 bg-white/50 dark:bg-dark-bg/50 rounded-2xl hover:bg-white dark:hover:bg-dark-bg transition-all hover:scale-105 hover:shadow-xl">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary/20 transition-colors">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-foreground">Enterprise Security</h3>
              <p className="text-foreground/70 leading-relaxed">Files encrypted with industry-standard protocols and stored securely in the cloud</p>
            </div>

            <div className="group text-center p-8 bg-white/50 dark:bg-dark-bg/50 rounded-2xl hover:bg-white dark:hover:bg-dark-bg transition-all hover:scale-105 hover:shadow-xl">
              <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-secondary/20 transition-colors">
                <svg className="w-8 h-8 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-foreground">Smart Auto-Expiry</h3>
              <p className="text-foreground/70 leading-relaxed">Files automatically delete after 24 hours with real-time countdown timers</p>
            </div>

            <div className="group text-center p-8 bg-white/50 dark:bg-dark-bg/50 rounded-2xl hover:bg-white dark:hover:bg-dark-bg transition-all hover:scale-105 hover:shadow-xl">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary/20 transition-colors">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-foreground">Project Management</h3>
              <p className="text-foreground/70 leading-relaxed">Organized project-based sharing with role-based access and client management</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-white/90 mb-8 leading-relaxed">
            Join professionals who trust our platform for secure file sharing.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center bg-white text-primary hover:bg-white/90 px-8 py-4 rounded-lg font-semibold transition-all hover:scale-105 hover:shadow-lg"
          >
            Start Free Trial
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}
