import { SignIn } from '@clerk/nextjs';
import Link from 'next/link';

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link href="/" className="inline-block mb-8">
              <h1 className="text-3xl font-bold text-foreground">
                Secure<span className="text-primary">Transfer</span>
              </h1>
            </Link>
            <h2 className="text-2xl font-semibold text-foreground mb-2">Welcome Back</h2>
            <p className="text-foreground/70">Sign in to access your secure files and projects</p>
          </div>
          
          <div className="bg-white/50 dark:bg-dark-bg/50 rounded-2xl p-8 shadow-xl backdrop-blur-sm">
            <SignIn 
              appearance={{
                elements: {
                  formButtonPrimary: 
                    "bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-4 rounded-lg transition-all hover:scale-105",
                  socialButtonsBlockButton:
                    "border-2 border-foreground/20 hover:border-primary text-foreground hover:text-primary font-medium py-3 px-4 rounded-lg transition-all",
                  formFieldInput:
                    "border-2 border-foreground/20 focus:border-primary rounded-lg py-3 px-4 text-foreground bg-transparent",
                  headerTitle: "text-foreground font-semibold text-xl",
                  headerSubtitle: "text-foreground/70",
                  socialButtonsBlockButtonText: "font-medium",
                  dividerText: "text-foreground/50",
                  footerActionText: "text-foreground/70",
                  footerActionLink: "text-primary hover:text-primary/80 font-semibold",
                },
                layout: {
                  socialButtonsPlacement: "top",
                },
              }}
            />
          </div>
          
          <p className="text-center mt-6 text-foreground/70">
            Don&apos;t have an account?{' '}
            <Link href="/sign-up" className="text-primary hover:text-primary/80 font-semibold">
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}