import { RootRoute, Outlet, createRootRouteWithContext } from '@tanstack/react-router';
import { ReactNode } from 'react';
import { fetchSession, type AuthRouterContext } from '../utils/auth-guards';

/**
 * Root route with authentication context
 * Provides session information to all child routes
 */
export const Route = createRootRouteWithContext<AuthRouterContext>()({
  beforeLoad: async () => {
    // Fetch current session when app loads
    const session = await fetchSession();
    return {
      session: session || null,
    };
  },

  component: RootComponent,
});

function RootComponent() {
  const context = Route.useRouteContext() as any;
  const user = context.session?.user;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-blue-600">Cazamais</h1>
            <p className="text-sm text-gray-500 ml-4">Coworking Management</p>
          </div>

          <div className="flex items-center gap-6">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                {user.image && (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="w-10 h-10 rounded-full border-2 border-blue-200"
                  />
                )}
                <div className="flex gap-2">
                  <a
                    href="/dashboard"
                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition"
                  >
                    Dashboard
                  </a>
                  <form action="/api/auth/signout" method="POST" className="inline">
                    <button
                      type="submit"
                      className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      Sair
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <a
                href="/auth/signin"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                Entrar
              </a>
            )}
          </div>
        </nav>
      </header>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-sm text-gray-600">
          <p>&copy; 2025 Cazamais. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
