'use client';

import { SessionProvider } from 'next-auth/react';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';

function AuthSync({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, fetchUser } = useAuthStore();

  useEffect(() => {
    // Try to fetch user data from NextAuth session if authenticated
    // but don't override the Zustand store if user is already set
    if (isAuthenticated) {
      fetchUser().catch(() => {
        // Silently fail - user data is already in store from login
      });
    }
  }, [isAuthenticated, fetchUser]);

  return <>{children}</>;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthSync>{children}</AuthSync>
    </SessionProvider>
  );
}
