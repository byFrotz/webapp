import { createRoute, useSearch } from '@tanstack/react-router';
import { useNavigate } from '@tanstack/react-router';
import { Route as rootRoute } from './__root';

interface ErrorSearchParams {
  error?: string;
}

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/error',
  validateSearch: (search: Record<string, unknown>): ErrorSearchParams => {
    return {
      error: (search.error as string) || 'Unknown error',
    };
  },
  component: AuthErrorPage,
});

function AuthErrorPage() {
  const { error } = useSearch({ from: '/auth/error' as any });
  const navigate = useNavigate();

  const errorMessages: Record<string, { title: string; description: string }> = {
    Callback: {
      title: 'Erro de Callback',
      description: 'Houve um problema ao processar sua autenticação. Tente novamente.',
    },
    OAuthSignin: {
      title: 'Erro ao conectar com provedor',
      description: 'Não foi possível conectar com o provedor OAuth. Verifique suas credenciais.',
    },
    OAuthCallback: {
      title: 'Erro no callback OAuth',
      description: 'Houve um erro ao processar o retorno do provedor OAuth.',
    },
    EmailSignInError: {
      title: 'Erro de autenticação por email',
      description: 'Falha ao autenticar com email e senha.',
    },
    CredentialsSignin: {
      title: 'Credenciais inválidas',
      description: 'Email ou senha incorretos. Tente novamente.',
    },
    AccessDenied: {
      title: 'Acesso Negado',
      description: 'Você não tem permissão para acessar este recurso.',
    },
    Verification: {
      title: 'Erro de verificação',
      description: 'O link de verificação expirou ou é inválido.',
    },
  };

  const errorInfo = errorMessages[error as string] || {
    title: 'Erro de Autenticação',
    description: 'Ocorreu um erro desconhecido. Tente novamente mais tarde.',
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Error Card */}
        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          {/* Header with Error Icon */}
          <div className="bg-gradient-to-r from-red-600 to-orange-600 px-6 py-8 text-center">
            <div className="flex justify-center mb-3">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white">{errorInfo.title}</h1>
          </div>

          {/* Content */}
          <div className="px-6 py-8">
            <p className="text-gray-600 text-center mb-6">
              {errorInfo.description}
            </p>

            {/* Error Code Display */}
            {error && (
              <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-xs text-gray-500 font-medium mb-1">Código do Erro:</p>
                <p className="text-sm font-mono text-gray-700 break-all">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => navigate({ to: '/auth/signin' as any })}
                className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition"
              >
                Voltar ao Login
              </button>

              <button
                onClick={() => navigate({ to: '/' })}
                className="w-full px-4 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
              >
                Ir para Início
              </button>
            </div>

            {/* Help Section */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-800 font-medium mb-2">Precisa de ajuda?</p>
              <p className="text-xs text-blue-700 mb-3">
                Se o problema persistir, entre em contato com nosso suporte.
              </p>
              <a
                href="mailto:support@cazamais.com"
                className="text-xs text-blue-600 hover:underline font-medium"
              >
                support@cazamais.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
