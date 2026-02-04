import Google from '@auth/core/providers/google';
import Credentials from '@auth/core/providers/credentials';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { db } from '@cazamais/db';
import type { AuthConfig } from '@auth/core';
import type { JWT } from '@auth/core/jwt';
import type { Session } from '@auth/core/types';

/**
 * Auth.js configuration for Cazamais
 * Supports Google OAuth and email/password authentication
 */
export const authConfig: AuthConfig = {
  secret: process.env.AUTH_SECRET,
  adapter: DrizzleAdapter(db),

  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),

    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // TODO: Implement real credential validation in Sprint 2
        // For now, demo mode for development
        if (
          credentials.email === 'demo@cazamais.com' &&
          credentials.password === 'demo123'
        ) {
          return {
            id: 'demo-user-id',
            email: 'demo@cazamais.com',
            name: 'Demo User',
            role: 'member',
            image: null,
          };
        }
        return null;
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: any }): Promise<JWT> {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || 'member';
      }
      return token;
    },

    async session({ session, token }: { session: Session; token: JWT }): Promise<Session> {
      if (session?.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as 'member' | 'staff' | 'admin') || 'member';
      }
      return session;
    },

    async redirect({ url, baseUrl }: { url: string; baseUrl: string }): Promise<string> {
      // Allowed redirect URLs
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },

  // Enable debug logging in development
  debug: process.env.NODE_ENV === 'development',
};

declare module '@auth/core/types' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: 'member' | 'staff' | 'admin';
      image?: string;
    };
  }

  interface User {
    role?: 'member' | 'staff' | 'admin';
  }
}
