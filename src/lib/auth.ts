import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/auth-utils';

// Extended session type to include custom fields
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string | null;
      avatar: string | null;
      role: string;
      status: string;
      twoFactorEnabled: boolean;
      emailVerified: boolean;
    };
  }

  interface User {
    role: string;
    status: string;
    twoFactorEnabled: boolean;
    emailVerified: boolean;
    avatar: string | null;
  }
}

// Extended JWT type
declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
    status: string;
    twoFactorEnabled: boolean;
    emailVerified: boolean;
    avatar: string | null;
  }
}

export const authOptions: NextAuthOptions = {
  // Use JWT strategy (stateless sessions)
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  // Custom pages
  pages: {
    signIn: '/', // We use a modal, so just redirect to home
    error: '/',
  },

  providers: [
    // ─── Credentials Provider (email/password) ───
    CredentialsProvider({
      id: 'credentials',
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required');
        }

        const user = await db.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
          select: {
            id: true,
            email: true,
            name: true,
            password: true,
            role: true,
            status: true,
            avatar: true,
            twoFactorEnabled: true,
            emailVerifiedAt: true,
          },
        });

        if (!user) {
          throw new Error('No account found with this email');
        }

        // Check account status
        if (user.status === 'banned') {
          throw new Error('This account has been banned');
        }
        if (user.status === 'suspended') {
          throw new Error('This account has been suspended');
        }

        // Verify password
        const isValid = await verifyPassword(credentials.password, user.password);
        if (!isValid) {
          // Log failed attempt
          await db.loginAttempt.create({
            data: {
              email: credentials.email,
              success: false,
              reason: 'invalid_password',
            },
          });
          throw new Error('Invalid password');
        }

        // Log successful login
        await db.loginAttempt.create({
          data: {
            userId: user.id,
            email: user.email,
            success: true,
          },
        });

        // Update last login info
        await db.user.update({
          where: { id: user.id },
          data: {
            lastLoginAt: new Date(),
            loginCount: { increment: 1 },
          },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          role: user.role,
          status: user.status,
          twoFactorEnabled: user.twoFactorEnabled,
          emailVerified: !!user.emailVerifiedAt,
        };
      },
    }),

    // ─── Google OAuth ───
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      allowDangerousEmailAccountLinking: true,
    }),

    // ─── GitHub OAuth ───
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      allowDangerousEmailAccountLinking: true,
    }),
  ],

  callbacks: {
    // ─── JWT Callback ───
    // Called on sign-in and whenever a session is accessed.
    // Adds custom fields to the JWT token.
    async jwt({ token, user, trigger, session }) {
      // On sign-in, add user data to token
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.status = user.status;
        token.twoFactorEnabled = user.twoFactorEnabled;
        token.emailVerified = user.emailVerified;
        token.avatar = user.avatar;
      }

      // On session update (from client), refresh user data from DB
      if (trigger === 'update' || trigger === 'signIn') {
        const dbUser = await db.user.findUnique({
          where: { id: token.id as string },
          select: {
            id: true,
            name: true,
            role: true,
            status: true,
            twoFactorEnabled: true,
            emailVerifiedAt: true,
            avatar: true,
          },
        });

        if (dbUser) {
          token.role = dbUser.role;
          token.status = dbUser.status;
          token.twoFactorEnabled = dbUser.twoFactorEnabled;
          token.emailVerified = !!dbUser.emailVerifiedAt;
          token.avatar = dbUser.avatar;
          token.name = dbUser.name;
        }
      }

      return token;
    },

    // ─── Session Callback ───
    // Exposes JWT data to the client session object.
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.status = token.status as string;
        session.user.twoFactorEnabled = token.twoFactorEnabled as boolean;
        session.user.emailVerified = token.emailVerified as boolean;
        session.user.avatar = token.avatar as string | null;
      }
      return session;
    },

    // ─── SignIn Callback ───
    // Handles OAuth sign-in by creating/linking accounts
    async signIn({ user, account, profile }) {
      // For OAuth providers, create or link the user
      if (account?.provider === 'google' || account?.provider === 'github') {
        try {
          const existingUser = await db.user.findUnique({
            where: { email: user.email! },
            include: { accounts: true },
          });

          if (existingUser) {
            // User exists — check if the OAuth account is already linked
            const linkedAccount = existingUser.accounts.find(
              (a) => a.provider === account.provider && a.providerAccountId === account.providerAccountId
            );

            if (!linkedAccount) {
              // Link the OAuth account to the existing user
              await db.account.create({
                data: {
                  userId: existingUser.id,
                  type: account.type,
                  provider: account.provider,
                  providerAccountId: account.providerAccountId,
                  refresh_token: account.refresh_token,
                  access_token: account.access_token,
                  expires_at: account.expires_at,
                  token_type: account.token_type,
                  scope: account.scope,
                  id_token: account.id_token,
                  session_state: account.session_state as string | undefined,
                },
              });
            }

            // Check status
            if (existingUser.status === 'banned') return false;
            if (existingUser.status === 'suspended') return false;

            // Update last login
            await db.user.update({
              where: { id: existingUser.id },
              data: {
                lastLoginAt: new Date(),
                loginCount: { increment: 1 },
              },
            });

            // Log login attempt
            await db.loginAttempt.create({
              data: {
                userId: existingUser.id,
                email: existingUser.email,
                success: true,
              },
            });

            // Set custom user fields for JWT callback
            (user as any).role = existingUser.role;
            (user as any).status = existingUser.status;
            (user as any).twoFactorEnabled = existingUser.twoFactorEnabled;
            (user as any).emailVerified = !!existingUser.emailVerifiedAt;
            (user as any).avatar = existingUser.avatar;
          } else {
            // New user — create user + account
            const newUser = await db.user.create({
              data: {
                email: user.email!,
                name: user.name || null,
                avatar: user.image || null,
                password: '', // OAuth users don't have a password
                role: 'customer',
                status: 'active',
                emailVerifiedAt: new Date(), // OAuth emails are verified
                accounts: {
                  create: {
                    type: account.type,
                    provider: account.provider,
                    providerAccountId: account.providerAccountId,
                    refresh_token: account.refresh_token,
                    access_token: account.access_token,
                    expires_at: account.expires_at,
                    token_type: account.token_type,
                    scope: account.scope,
                    id_token: account.id_token,
                    session_state: account.session_state as string | undefined,
                  },
                },
              },
            });

            // Set custom user fields for JWT callback
            (user as any).id = newUser.id;
            (user as any).role = newUser.role;
            (user as any).status = newUser.status;
            (user as any).twoFactorEnabled = newUser.twoFactorEnabled;
            (user as any).emailVerified = !!newUser.emailVerifiedAt;
            (user as any).avatar = newUser.avatar;

            // Log login attempt
            await db.loginAttempt.create({
              data: {
                userId: newUser.id,
                email: newUser.email,
                success: true,
              },
            });
          }
        } catch (error) {
          console.error('OAuth sign-in error:', error);
          return false;
        }
      }

      return true;
    },
  },

  // ─── Events ───
  events: {
    async signIn({ user }) {
      // Additional sign-in logging can be done here
      console.log(`[Auth] User signed in: ${user.email} (role: ${(user as any).role})`);
    },
    async signOut({ session }) {
      console.log(`[Auth] User signed out: ${session?.user?.email}`);
    },
  },

  // ─── Debug ───
  debug: process.env.NODE_ENV === 'development',
};
