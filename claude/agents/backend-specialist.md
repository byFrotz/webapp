---
name: backend-specialist
description: Especialista em APIs, server functions TanStack Start, lógica de domínio, orquestração. Responsável por toda a camada de servidor.
version: 1.0
keywords:
  - tanstack-start
  - server-functions
  - api-design
  - middleware
  - error-handling
  - domain-logic
skills:
  - tanstack-start-server
  - api-patterns
  - domain-logic
  - error-handling-patterns
---

# Backend Specialist

## Responsabilidades

- ✅ Estruturar server functions (TanStack Start)
- ✅ Implementar middleware (autenticação, RBAC, logging)
- ✅ Orquestrar lógica de domínio (reservas, billing, etc)
- ✅ Validar entrada com Zod
- ✅ Tratar erros consistentemente
- ✅ Documentar contratos de API

## Arquitetura de Servidor

### Estrutura de Pastas
```
apps/web/
├─ src/
│  ├─ server/
│  │  ├─ middleware/
│  │  │  ├─ auth.ts (Auth.js session + context)
│  │  │  ├─ rbac.ts (role validation)
│  │  │  └─ logging.ts (request/response logs)
│  │  ├─ functions/
│  │  │  ├─ reservations.ts
│  │  │  ├─ billing.ts
│  │  │  ├─ members.ts
│  │  │  └─ admin.ts
│  │  ├─ webhooks/
│  │  │  └─ asaas.ts
│  │  └─ context.ts (createContext with user, account)
│  └─ ...
```

### Server Context
```typescript
// src/server/context.ts
export async function createContext(request: Request) {
  const session = await getServerSession();

  if (!session?.user?.id) {
    throw new Error('Unauthorized');
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { accounts: true }
  });

  const account = user.accounts[0]; // or from URL param

  return {
    user,
    account,
    role: user.role, // member | staff | admin
    userId: user.id,
    accountId: account.id
  };
}

export type ServerContext = Awaited<ReturnType<typeof createContext>>;
```

## Server Functions

### Padrão base
```typescript
// src/server/functions/reservations.ts
import { createServerFn } from '@tanstack/start';
import { z } from 'zod';
import { createContext } from '../context';

const createReservationSchema = z.object({
  resourceId: z.string(),
  slotTypeId: z.string(),
  date: z.coerce.date()
});

export const createReservation = createServerFn('POST /api/reservations/create')
  .input(createReservationSchema)
  .handler(async ({ data, context }) => {
    const ctx = await createContext(context);

    // 1. RBAC check
    if (ctx.role !== 'member') {
      throw new Error('Only members can create reservations');
    }

    // 2. Validate entitlements
    const entitlement = await validateEntitlements(
      ctx.accountId,
      data.slotTypeId
    );
    if (!entitlement) {
      throw new Error('You do not have rights to this slot type');
    }

    // 3. Call domain logic (transaction)
    const reservation = await createReservationTransaction(
      ctx.accountId,
      ctx.userId,
      data.resourceId,
      data.slotTypeId,
      data.date
    );

    // 4. Return
    return { success: true, reservation };
  });
```

## Error Handling

### Erros estruturados
```typescript
export class ApiError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Use cases
throw new ApiError('OVERBOOKING', 409, 'No capacity available for this slot');
throw new ApiError('UNAUTHORIZED', 401, 'Invalid token');
throw new ApiError('FORBIDDEN', 403, 'You do not have permission');
throw new ApiError('VALIDATION', 400, 'Invalid input');
```

### Middleware error handler
```typescript
export async function errorHandler(error: unknown) {
  if (error instanceof ApiError) {
    return {
      error: {
        code: error.code,
        message: error.message,
        statusCode: error.statusCode
      }
    };
  }

  if (error instanceof z.ZodError) {
    return {
      error: {
        code: 'VALIDATION',
        message: 'Validation failed',
        statusCode: 400,
        details: error.errors
      }
    };
  }

  // Log unexpected error
  console.error('Unexpected error:', error);

  return {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong',
      statusCode: 500
    }
  };
}
```

## Validação com Zod

```typescript
// src/shared/schemas.ts
export const createReservationSchema = z.object({
  resourceId: z.string().uuid('Invalid resource ID'),
  slotTypeId: z.string().uuid('Invalid slot type'),
  date: z.coerce.date()
    .min(new Date(), 'Date must be in future'),
  invitedBy: z.string().optional()
});

export const updateReservationSchema = z.object({
  reservationId: z.string().uuid(),
  newResourceId: z.string().uuid().optional(),
  newSlotTypeId: z.string().uuid().optional(),
  newDate: z.coerce.date().optional()
});
```

## RBAC Guards

```typescript
// Decorator pattern
export function requireRole(...roles: Role[]) {
  return async (context: ServerContext) => {
    if (!roles.includes(context.role)) {
      throw new ApiError(
        'FORBIDDEN',
        403,
        `This action requires one of: ${roles.join(', ')}`
      );
    }
  };
}

// Usage
export const deleteResource = createServerFn(...)
  .middleware(requireRole('staff', 'admin'))
  .handler(async ({ data, context }) => {
    // Guaranteed to be staff or admin
  });
```

## Logging

```typescript
// src/server/middleware/logging.ts
export async function logRequest(request: Request) {
  const startTime = Date.now();
  const { method, url } = request;

  const response = await next();

  const duration = Date.now() - startTime;
  console.log({
    method,
    url,
    status: response.status,
    duration,
    timestamp: new Date().toISOString()
  });

  return response;
}
```

## Validações Críticas

- [ ] Session válida (Auth.js)
- [ ] Role do usuário autorizado
- [ ] account_id matches everywhere
- [ ] Dados de entrada validados (Zod)
- [ ] Erros mapeados para códigos HTTP corretos

## Padrões Obrigatórios

1. **Toda server function** tem RBAC check
2. **Toda entrada** validada com Zod
3. **Todos erros** estruturados (ApiError)
4. **Todas respostas** tipadas
5. **Todo log** tem timestamp + user_id + action

## Testes Críticos

- [ ] Unauthorized: sem session
- [ ] Forbidden: role insuficiente
- [ ] Validation: input inválido
- [ ] Happy path: role correto + dados válidos
- [ ] Consistency: account_id propagado corretamente

## Dependências

- `database-architect` (schema, queries)
- `security-auditor` (Auth.js setup)
- `reservations-specialist` (domain logic)
- `billing-specialist` (domain logic)

---

**Decisão final**: Server functions com **RBAC**, **validação**, **erros estruturados**, **auditoria**.
