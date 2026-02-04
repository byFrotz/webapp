import { createRoute } from '@tanstack/react-router';
import { useRouteContext } from '@tanstack/react-router';
import { Route as rootRoute } from './__root';
import { signOut } from '../utils/auth-guards';
import type { AuthRouterContext } from '../utils/auth-guards';

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  beforeLoad: ({ context }: { context: any }) => {
    // Access the context which should have session info
    const authContext = context as AuthRouterContext;

    // For now, we'll allow access without strict session validation
    // In production, you'd want to require auth here
    return { session: authContext.session };
  },
  component: DashboardPage,
});

function DashboardPage() {
  const context = useRouteContext({ from: '/dashboard' as any }) as AuthRouterContext;
  const user = context.session?.user;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard - Cazamais
          </h1>
          <button
            onClick={signOut}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Sair
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Bem-vindo, {user?.name || 'Usuário'}!
          </h2>
          <p className="text-gray-600">
            Você está autenticado e pode acessar todos os recursos disponíveis.
          </p>
        </div>

        {/* User Info Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Account Info */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <svg className="w-6 h-6 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Informações da Conta
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Email:</p>
                <p className="font-medium text-gray-900">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Nome:</p>
                <p className="font-medium text-gray-900">{user?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Função:</p>
                <p className="font-medium text-gray-900 capitalize">
                  {user?.role === 'member' && 'Membro'}
                  {user?.role === 'staff' && 'Staff'}
                  {user?.role === 'admin' && 'Administrador'}
                </p>
              </div>
            </div>
          </div>

          {/* Profile Picture */}
          {user?.image && (
            <div className="bg-white rounded-lg shadow-lg p-6 flex flex-col items-center justify-center">
              <img
                src={user.image}
                alt={user.name}
                className="w-24 h-24 rounded-full mb-4 border-4 border-blue-200"
              />
              <p className="text-sm text-gray-500">Foto de Perfil</p>
            </div>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Feature 1 */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Reservas</h3>
            <p className="text-gray-600 text-sm">
              Gerencie suas reservas de espaços e salas.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Faturamento</h3>
            <p className="text-gray-600 text-sm">
              Acompanhe suas assinaturas e pagamentos.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Configurações</h3>
            <p className="text-gray-600 text-sm">
              Personalize suas preferências e informações.
            </p>
          </div>
        </div>

        {/* Debug Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-yellow-400">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <svg className="w-6 h-6 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 12 10.5h3m.464 4.465l.707.707M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Dados da Sessão (Debug)
          </h3>
          <div className="bg-gray-800 text-green-400 p-4 rounded-lg font-mono text-xs overflow-auto max-h-64">
            <pre>{JSON.stringify(context.session, null, 2)}</pre>
          </div>
        </div>
      </main>
    </div>
  );
}
