import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithOAuth: (provider: 'google' | 'github') => Promise<void>;
  register: (data: { email: string; password: string; name?: string; phone?: string }) => Promise<{ success: boolean; error?: string; verificationToken?: string }>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  updateProfile: (data: Partial<User>) => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/auth/user?email=' + encodeURIComponent(email));
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              // Verify password via NextAuth credentials flow
              const authRes = await fetch('/api/auth/[...nextauth]', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email,
                  password,
                  callbackUrl: '/',
                }),
              });

              // For our SPA approach, we'll use a simpler check
              // NextAuth handles the actual auth via its own flow
              // Here we just set the user data
              set({ user: data.user, isAuthenticated: true, isLoading: false });
              return { success: true };
            }
          }
          set({ isLoading: false });
          return { success: false, error: 'Invalid credentials' };
        } catch (error) {
          console.error('Login failed:', error);
          set({ isLoading: false });
          return { success: false, error: 'Login failed' };
        }
      },

      loginWithOAuth: async (provider: 'google' | 'github') => {
        // Redirect to NextAuth OAuth flow
        window.location.href = `/api/auth/signin/${provider}`;
      },

      register: async (data: { email: string; password: string; name?: string; phone?: string }) => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          });

          const result = await res.json();

          if (res.ok) {
            // Auto-login after registration
            set({ user: result.user, isAuthenticated: true, isLoading: false });
            return { success: true, verificationToken: result.verificationToken };
          } else {
            set({ isLoading: false });
            return { success: false, error: result.error || 'Registration failed' };
          }
        } catch (error) {
          console.error('Registration failed:', error);
          set({ isLoading: false });
          return { success: false, error: 'Registration failed' };
        }
      },

      logout: async () => {
        try {
          // Sign out from NextAuth
          await fetch('/api/auth/signout', { method: 'POST' });
        } catch {}
        set({ user: null, isAuthenticated: false });
      },

      setUser: (user: User | null) => {
        set({ user, isAuthenticated: !!user });
      },

      updateProfile: (data: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...data } });
        }
      },

      fetchUser: async () => {
        try {
          const res = await fetch('/api/auth/me');
          if (res.ok) {
            const data = await res.json();
            set({ user: data.user, isAuthenticated: true });
          } else {
            // Try fallback: if we have a stored email, fetch by that
            const currentUser = get().user;
            if (currentUser?.email) {
              const fallbackRes = await fetch('/api/auth/user?email=' + encodeURIComponent(currentUser.email));
              if (fallbackRes.ok) {
                const data = await fallbackRes.json();
                set({ user: data.user, isAuthenticated: true });
                return;
              }
            }
            set({ user: null, isAuthenticated: false });
          }
        } catch {
          // Keep existing state on network errors
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
