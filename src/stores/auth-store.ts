import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User) => void;
  updateProfile: (data: Partial<User>) => void;
}

// These must match the actual database IDs from the seed
// Run `bunx tsx prisma/seed.ts` to regenerate
const DEMO_USERS: Record<string, User> = {};

// Fetch user IDs from API on first login attempt
async function fetchUserId(email: string): Promise<User | null> {
  try {
    const res = await fetch(`/api/auth/user?email=${encodeURIComponent(email)}`);
    if (res.ok) {
      const data = await res.json();
      return data.user;
    }
  } catch {}
  return null;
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
          // Demo login - accepts any of the seeded users with password123
          if (password === 'password123') {
            const user = await fetchUserId(email);
            if (user) {
              set({ user, isAuthenticated: true, isLoading: false });
              return true;
            }
          }
          set({ isLoading: false });
          return false;
        } catch (error) {
          console.error('Login failed:', error);
          set({ isLoading: false });
          return false;
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      updateProfile: (data: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...data } });
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
