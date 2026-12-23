'use client';

import React, { createContext, useContext, useState, useTransition } from 'react';
import { LoadingScreen } from './LoadingScreen';

interface LoadingContextType {
  setIsLoading: (loading: boolean) => void;
  startTransition: (fn: () => Promise<void> | void) => void;
  isPending: boolean;
}

const LoadingContext = createContext<LoadingContextType | null>(null);

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startReactTransition] = useTransition();


  const startTransition = (fn: () => Promise<void> | void) => {
    setIsLoading(true);
    startReactTransition(async () => {
      try {
        await fn();
      } finally {
        setIsLoading(false);
      }
    });
  };

  return (
    <LoadingContext.Provider value={{ setIsLoading, startTransition, isPending }}>
      {children}
      {(isLoading || isPending) && <LoadingScreen intro={false} />}
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
}
