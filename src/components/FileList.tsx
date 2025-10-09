'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';

interface FileData {
  id: string;
  filename: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
  expiresAt: Date;
  uploadedBy: {
    name: string;
  };
}

interface FileListProps {
  files: FileData[];
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function ExpiryCountdown({ expiresAt }: { expiresAt: Date }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateTimeLeft = () => {
      const now = new Date();
      const expiry = new Date(expiresAt);
      const diff = expiry.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft('Expired');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);
    
    return () => clearInterval(interval);
  }, [expiresAt]);

  const now = new Date();
  const expiry = new Date(expiresAt);
  const isExpired = expiry.getTime() <= now.getTime();
  const hoursLeft = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  return (
    <span className={`text-xs font-medium ${
      isExpired ? 'text-red-500' : 
      hoursLeft < 1 ? 'text-red-500' :
      hoursLeft < 6 ? 'text-orange-500' : 
      'text-secondary'
    }`}>
      {timeLeft}
    </span>
  );
}

export default function FileList({ files }: FileListProps) {
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleDownload = async (fileId: string, filename: string) => {
    setDownloading(fileId);
    
    try {
      const response = await fetch(`/api/files/${fileId}/download`);
      
      if (!response.ok) {
        throw new Error('Failed to download file');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download file. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  if (files.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-3">No files uploaded yet</h3>
        <p className="text-foreground/70">Upload some files to get started with secure sharing.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {files.map((file) => {
        const now = new Date();
        const expiry = new Date(file.expiresAt);
        const hoursLeft = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60);
        const isExpired = expiry.getTime() <= now.getTime();
        
        return (
          <div
            key={file.id}
            className="group flex items-center justify-between p-6 bg-white/30 dark:bg-dark-bg/30 rounded-xl hover:bg-white/50 dark:hover:bg-dark-bg/50 transition-all hover:scale-[1.01] border border-foreground/5"
          >
            <div className="flex items-center space-x-4 min-w-0 flex-1">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                  {file.filename}
                </p>
                <div className="flex items-center space-x-3 text-xs text-foreground/60 mt-2">
                  <div className="flex items-center">
                    <svg className="w-3 h-3 mr-1 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    {formatBytes(file.fileSize)}
                  </div>
                  <span className="text-foreground/30">•</span>
                  <div className="flex items-center">
                    <svg className="w-3 h-3 mr-1 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {file.uploadedBy.name}
                  </div>
                  <span className="text-foreground/30">•</span>
                  <div className="flex items-center">
                    <svg className="w-3 h-3 mr-1 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {formatDistanceToNow(new Date(file.uploadedAt))} ago
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <div className="text-right">
                <div className="text-xs font-medium text-foreground/60 mb-1">Expires in:</div>
                <div className={`px-2 py-1 rounded-lg text-xs font-medium ${
                  isExpired ? 'bg-red-100 text-red-700' :
                  hoursLeft < 1 ? 'bg-red-100 text-red-700' :
                  hoursLeft < 6 ? 'bg-orange-100 text-orange-700' :
                  'bg-secondary/10 text-secondary'
                }`}>
                  <ExpiryCountdown expiresAt={file.expiresAt} />
                </div>
              </div>
              
              <button
                onClick={() => handleDownload(file.id, file.filename)}
                disabled={downloading === file.id || isExpired}
                className="bg-primary hover:bg-primary/90 disabled:bg-foreground/20 disabled:text-foreground/50 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105 flex items-center"
              >
                {downloading === file.id ? (
                  <>
                    <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Downloading...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {isExpired ? 'Expired' : 'Download'}
                  </>
                )}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}