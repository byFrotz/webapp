import { redirect } from '@tanstack/react-router';

/**
 * Session interface matching Auth.js session structure
 */
export interface AuthSession {
  user?: {
    id: string;
    email: string;
    name: string;
    role: 'member' | 'staff' | 'admin';
    image?: string;
  };
  expires?: string;
}

/**
 * Route context with session
 */
export interface AuthRouterContext {
  session: AuthSession | null;
}

/**
 * Require authentication to access a route
 * Redirects to signin if not authenticated
 */
export function requireAuth(context: AuthRouterContext): AuthSession {
  if (!context.session || !context.session.user) {
    throw redirect({
      to: '/auth/signin' as any,
      search: { redirect: window.location.pathname } as any,
    } as any);
  }
  return context.session;
}

/**
 * Require specific roles for route access
 * Redirects to unauthorized if user doesn't have required role
 */
export function requireRole(
  context: AuthRouterContext,
  allowedRoles: Array<'member' | 'staff' | 'admin'>,
) {
  const session = requireAuth(context);

  if (!session.user) {
    throw redirect({ to: '/auth/signin' as any } as any);
  }

  const userRole = session.user.role;

  if (!allowedRoles.includes(userRole)) {
    throw redirect({
      to: '/unauthorized' as any,
      search: { reason: 'insufficient_permissions' } as any,
    } as any);
  }

  return session;
}

/**
 * Fetch current session from the server
 * Can be called from route loaders or beforeLoad hooks
 */
export async function fetchSession(): Promise<AuthSession | null> {
  try {
    const response = await fetch('/api/auth/session', {
      credentials: 'include',
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to fetch session:', error);
    return null;
  }
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<void> {
  try {
    const response = await fetch('/api/auth/signout', {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to sign out');
    }

    // Reload the page to clear session
    window.location.href = '/auth/signin';
  } catch (error) {
    console.error('Failed to sign out:', error);
  }
}

/**
 * Sign in with credentials (email/password)
 */
export async function signInWithCredentials(
  email: string,
  password: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch('/api/auth/signin/credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      credentials: 'include',
    });

    if (!response.ok) {
      const data = await response.json();
      return { ok: false, error: data.message || 'Authentication failed' };
    }

    return { ok: true };
  } catch (error) {
    return { ok: false, error: 'Network error' };
  }
}

/**
 * Sign in with OAuth provider
 */
export function signInWithProvider(provider: string): void {
  window.location.href = `/api/auth/signin/${provider}`;
}
