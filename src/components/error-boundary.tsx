'use client';

import { useEffect } from 'react';

export function ErrorBoundary({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Handle browser extension timeout errors
    const handleError = (event: ErrorEvent) => {
      if (event.error?.message?.includes('Timeout') || 
          event.error?.message?.includes('chrome-extension') ||
          event.error?.message?.includes('WrappedError: Timeout')) {
        console.warn('Browser extension error caught and ignored:', event.error.message);
        event.preventDefault();
        return false;
      }
    };

    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason?.message?.includes('Timeout') || 
          event.reason?.message?.includes('chrome-extension') ||
          event.reason?.message?.includes('WrappedError: Timeout')) {
        console.warn('Browser extension promise rejection caught and ignored:', event.reason.message);
        event.preventDefault();
        return false;
      }
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  return <>{children}</>;
}
