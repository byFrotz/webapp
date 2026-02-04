---
name: tanstack-start-server
description: Setup TanStack Start com server functions, middleware, context. Backend runtime.
version: 1.0
keywords:
  - tanstack-start
  - server-functions
  - middleware
  - context
skills_for:
  - backend-specialist
---

# TanStack Start Server

## O que fazer

1. Criar `apps/web/src/server/` estrutura
2. Setup server functions base
3. Implementar middleware (auth, logging, RBAC)
4. Criar context com session + user + account
5. Validacao de entrada (Zod)

## Estrutura

```
src/server/
├─ middleware/
│  ├─ auth.ts
│  ├─ rbac.ts
│  └─ logging.ts
├─ functions/
│  ├─ reservations.ts
│  ├─ billing.ts
│  └─ admin.ts
├─ context.ts
└─ webhooks/
   └─ asaas.ts
```

## Server Function Base

```typescript
import { createServerFn } from '@tanstack/start';
import { createContext } from '../context';

export const myFunction = createServerFn('POST /api/my-function')
  .input(myInputSchema)
  .handler(async ({ data, context }) => {
    const ctx = await createContext(context);
    // Logica aqui
    return result;
  });
```

## Context

```typescript
const context = {
  user, // from session
  account, // first account
  role, // member | staff | admin
  userId, accountId
};
```

Ver `backend-specialist.md` para detalhes.

## Validacao

```bash
# Compilacao
pnpm build
# Esperado: sem erros TypeScript
```
