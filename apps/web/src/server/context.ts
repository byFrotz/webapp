import { getServerSession } from '../lib/auth';
import { db } from '@cazamais/db';

export async function createContext() {
  const session = await getServerSession();

  if (!session?.user?.id) {
    throw new Error('Unauthorized');
  }

  // TODO: Get user from DB (Sprint 2)
  // For now, return basic context from session
  return {
    user: {
      id: session.user.id,
      email: session.user.email,
      role: (session.user as any).role || 'member'
    },
    userId: session.user.id,
    accountId: 'demo-account' // TODO: get from accountMembers (Sprint 2)
  };
}

export type ServerContext = Awaited<ReturnType<typeof createContext>>;
