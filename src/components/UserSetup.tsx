'use client';

export default function UserSetup() {
  const handleCompleteSetup = async () => {
    try {
      await fetch('/api/user/sync', { method: 'POST' });
      window.location.reload();
    } catch (error) {
      console.error('Setup failed:', error);
      alert('Setup failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Setting up your account...</h2>
        <p className="text-gray-600 mb-4">Please wait while we complete your account setup.</p>
        
        <button
          onClick={handleCompleteSetup}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Complete Setup
        </button>
        
        <p className="text-sm text-gray-500 mt-4">
          Click the button above if this page doesn&apos;t refresh automatically.
        </p>
      </div>
    </div>
  );
}