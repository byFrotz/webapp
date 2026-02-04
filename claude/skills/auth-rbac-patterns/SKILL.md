---
name: auth-rbac-patterns
description: Auth.js setup com RBAC (roles). Sessoes, providers, callbacks, middleware.
version: 1.0
keywords:
  - auth-js
  - rbac
  - session-management
  - providers
skills_for:
  - security-auditor
---

# Auth RBAC Patterns

## O que fazer

1. Setup Auth.js (NextAuth ou similar)
2. Configurar providers: Google OAuth + Credentials
3. Adicionar role ao JWT token
4. Implementar RBAC guard (requireRole middleware)
5. Setup session strategy (JWT, maxAge 30 dias)

## Auth.js Config

```typescript
export const authOptions = {
  providers: [
    GoogleProvider({...}),
    CredentialsProvider({...})
  ],
  callbacks: {
    jwt({ token, user }) { /* add user.role to token */ },
    session({ session, token }) { /* add token.role to session */ }
  },
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 }
};
```

## RBAC Guard

```typescript
export function requireRole(...roles: Role[]) {
  return async (context: ServerContext) => {
    if (!roles.includes(context.role)) {
      throw new ApiError('FORBIDDEN', 403, 'Insufficient permissions');
    }
  };
}
```

## Roles

- member: criar/ler proprias reservas
- staff: gerenciar recursos e ver clientes
- admin: tudo

Ver `security-auditor.md` para detalhes.

## Validacao

```bash
# Test auth flow
npm test -- tests/integration/auth.test.ts
# Esperado: login funciona, role present em session
```
