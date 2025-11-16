'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  message?: string;
}

export function LoadingSpinner({ size = 'md', className, message }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      <Loader2 className={cn('animate-spin text-mm-primary', sizeClasses[size])} />
      {message && (
        <span className="text-gray-600 text-sm font-medium">{message}</span>
      )}
    </div>
  );
}

interface LoadingPageProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingPage({ message = 'लोड हुँदैछ...', fullScreen = true }: LoadingPageProps) {
  const containerClasses = fullScreen 
    ? 'min-h-screen bg-gray-50 flex items-center justify-center p-4'
    : 'flex items-center justify-center p-8';

  return (
    <div className={containerClasses}>
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-sm w-full">
        <div className="w-16 h-16 bg-mm-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <LoadingSpinner size="lg" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          {message}
        </h2>
        <p className="text-gray-600 text-sm">
          कृपया केहि समय पर्खनुहोस्...
        </p>
        
        {/* Progress animation */}
        <div className="mt-4 w-full bg-gray-200 rounded-full h-1 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-mm-primary to-amber-500 rounded-full animate-pulse" 
               style={{ 
                 width: '60%',
                 animation: 'loading-progress 2s ease-in-out infinite' 
               }} 
          />
        </div>
      </div>
      
      <style jsx>{`
        @keyframes loading-progress {
          0% { width: 0%; }
          50% { width: 80%; }
          100% { width: 60%; }
        }
      `}</style>
    </div>
  );
}