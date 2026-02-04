import { createRoute } from '@tanstack/react-router';
import { useRouteContext } from '@tanstack/react-router';
import { Route as rootRoute } from './__root';
import type { AuthRouterContext } from '../utils/auth-guards';

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

function HomePage() {
  const context = Route.useRouteContext() as AuthRouterContext;
  const user = context.session?.user;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-100">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Bem-vindo ao <span className="text-blue-600">Cazamais</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Gerenciamento inteligente de espaços de coworking. Reservas fáceis, colaboração eficiente.
          </p>

          {/* CTA Buttons */}
          <div className="flex gap-4 justify-center flex-wrap">
            {user ? (
              <>
                <a
                  href="/dashboard"
                  className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-bold text-lg"
                >
                  Ir para Dashboard
                </a>
                <a
                  href="#features"
                  className="px-8 py-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition font-bold text-lg"
                >
                  Conhecer Recursos
                </a>
              </>
            ) : (
              <>
                <a
                  href="/auth/signin"
                  className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-bold text-lg"
                >
                  Entrar
                </a>
                <a
                  href="#features"
                  className="px-8 py-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition font-bold text-lg"
                >
                  Conhecer Recursos
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
            Recursos Principais
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 border-2 border-gray-200 rounded-lg hover:border-blue-600 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Reservas Inteligentes
              </h3>
              <p className="text-gray-600">
                Faça reservas de salas e espaços com alguns cliques. Sistema inteligente evita conflitos.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 border-2 border-gray-200 rounded-lg hover:border-blue-600 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Faturamento Automático
              </h3>
              <p className="text-gray-600">
                Assinaturas e pagamentos gerenciados automaticamente. Integração com provedores de pagamento.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 border-2 border-gray-200 rounded-lg hover:border-blue-600 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-2a6 6 0 0112 0v2zm0 0h6v-2a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Gerenciamento de Membros
              </h3>
              <p className="text-gray-600">
                Controle de acesso, permissões e papéis de usuário. Integração com SSO.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 py-12 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold">500+</p>
              <p className="text-blue-100">Usuários Ativos</p>
            </div>
            <div>
              <p className="text-4xl font-bold">50+</p>
              <p className="text-blue-100">Espaços Gerenciados</p>
            </div>
            <div>
              <p className="text-4xl font-bold">10K+</p>
              <p className="text-blue-100">Reservas por Mês</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
