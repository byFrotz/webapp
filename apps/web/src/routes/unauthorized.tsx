import { createRoute, useNavigate } from '@tanstack/react-router';
import { Route as rootRoute } from './__root';

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/unauthorized',
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 to-orange-100 px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-orange-600 mb-4">403</h1>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Acesso Negado
        </h2>
        <p className="text-gray-600 mb-8 max-w-md">
          Você não tem permissão para acessar este recurso. Sua função atual não permite acessar esta área.
        </p>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate({ to: '/' })}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Ir para Início
          </button>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Voltar
          </button>
        </div>
      </div>
    </div>
  );
}
