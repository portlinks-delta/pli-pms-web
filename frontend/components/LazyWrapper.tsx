import { Suspense, ReactNode } from 'react';

interface LazyWrapperProps {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
}

export default function LazyWrapper({ children, fallback, className = '' }: LazyWrapperProps) {
  const defaultFallback = (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="w-8 h-8 border-2 border-brand-400/30 border-t-brand-400 rounded-full animate-spin"></div>
    </div>
  );

  return (
    <Suspense fallback={fallback || defaultFallback}>
      {children}
    </Suspense>
  );
}
