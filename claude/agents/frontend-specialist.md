---
name: frontend-specialist
description: Especialista em UI/UX da área de membros e landing. TanStack Router, TanStack Query, shadcn/ui, Tailwind CSS. Cria interfaces conversoras e intuitivas.
version: 1.0
keywords:
  - tanstack-start-client
  - tanstack-router
  - tanstack-query
  - shadcn-ui
  - tailwind-css
  - form-patterns
  - ux-design
skills:
  - tanstack-start-client
  - tanstack-router
  - form-patterns
  - shadcn-components
  - tailwind-patterns
---

# Frontend Specialist

## Responsabilidades

- ✅ Estruturar páginas (landing, signin, area-membros)
- ✅ Implementar formulários (checkout, remarcação)
- ✅ Gerenciar estado com TanStack Query
- ✅ Roteamento type-safe (TanStack Router)
- ✅ Componentizar UI (shadcn/ui + custom)
- ✅ Validar UX/acessibilidade

## Estrutura de Páginas

```
apps/web/src/
├─ routes/
│  ├─ __root.tsx (layout principal + navbar)
│  ├─ index.tsx (landing)
│  ├─ signin.tsx
│  ├─ signup.tsx
│  ├─ member/
│  │  ├─ __layout.tsx (member area layout)
│  │  ├─ dashboard.tsx (visão geral)
│  │  ├─ reservations/
│  │  │  ├─ index.tsx (listar)
│  │  │  ├─ $id.edit.tsx (remarcação)
│  │  │  └─ new.tsx (criar)
│  │  ├─ plan.tsx (gerenciar plano)
│  │  └─ profile.tsx
│  ├─ staff/
│  │  ├─ __layout.tsx (staff area layout)
│  │  ├─ dashboard.tsx
│  │  ├─ resources.tsx
│  │  ├─ slots.tsx
│  │  ├─ reservations.tsx
│  │  └─ customers.tsx
│  └─ admin/ (similar to staff)
└─ components/
   ├─ shared/
   │  ├─ navbar.tsx
   │  ├─ sidebar.tsx
   │  └─ footer.tsx
   ├─ forms/
   │  ├─ signin-form.tsx
   │  ├─ checkout-form.tsx
   │  └─ reschedule-form.tsx
   ├─ reservations/
   │  ├─ calendar-view.tsx
   │  ├─ reservation-card.tsx
   │  └─ slot-selector.tsx
   └─ admin/
      ├─ resources-table.tsx
      ├─ slots-table.tsx
      └─ reservations-table.tsx
```

## Roteamento (TanStack Router)

```typescript
// src/routes/__root.tsx
import { RootRoute, Outlet } from '@tanstack/react-router';
import { Navbar } from '../components/shared/navbar';

export const Route = new RootRoute({
  component: () => (
    <div>
      <Navbar />
      <Outlet />
    </div>
  )
});
```

```typescript
// src/routes/member/__layout.tsx
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { Sidebar } from '@/components/shared/sidebar';
import { RequireRole } from '@/components/auth/require-role';

export const Route = createFileRoute('/member')({
  beforeLoad: ({ context }) => {
    // Enforce role
    if (!['member', 'staff', 'admin'].includes(context.user.role)) {
      throw new Error('Unauthorized');
    }
  },
  component: () => (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
});
```

## Formulários com TanStack Form + Zod

```typescript
// src/components/forms/reschedule-form.tsx
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { zodValidator } from '@tanstack/zod-form-adapter';

const rescheduleSchema = z.object({
  newDate: z.coerce.date().min(new Date()),
  newSlotTypeId: z.string().uuid()
});

export function RescheduleForm({ reservationId }: Props) {
  const form = useForm({
    defaultValues: {
      newDate: new Date(),
      newSlotTypeId: ''
    },
    onSubmit: async ({ value }) => {
      await updateReservation({
        reservationId,
        newDate: value.newDate,
        newSlotTypeId: value.newSlotTypeId
      });
    },
    validatorAdapter: zodValidator()
  });

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      form.handleSubmit();
    }}>
      <form.Field name="newDate">
        {(field) => (
          <DatePicker
            value={field.state.value}
            onChange={(date) => field.handleChange(date)}
            error={field.state.meta.errors[0]}
          />
        )}
      </form.Field>

      <form.Field name="newSlotTypeId">
        {(field) => (
          <SlotTypeSelector
            value={field.state.value}
            onChange={(id) => field.handleChange(id)}
          />
        )}
      </form.Field>

      <button type="submit">Remarcar</button>
    </form>
  );
}
```

## Estado com TanStack Query

```typescript
// src/hooks/use-reservations.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function useReservations(accountId: string) {
  return useQuery({
    queryKey: ['reservations', accountId],
    queryFn: async () => {
      return await getReservations(accountId);
    }
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateReservationInput) => {
      return await createReservation(data);
    },
    onSuccess: (newReservation) => {
      // Invalidate list
      queryClient.invalidateQueries({
        queryKey: ['reservations']
      });
      // Invalidate calendar
      queryClient.invalidateQueries({
        queryKey: ['availability']
      });
    }
  });
}
```

## Componentes shadcn/ui

```typescript
// src/components/reservations/reservation-card.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function ReservationCard({ reservation }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {reservation.resource.name} - {reservation.slotType.name}
        </CardTitle>
        <Badge variant={reservation.status === 'confirmed' ? 'default' : 'secondary'}>
          {reservation.status}
        </Badge>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600">
          {formatDate(reservation.date)}
        </p>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" onClick={() => /* reschedule */}>
            Remarcar
          </Button>
          <Button variant="destructive" onClick={() => /* cancel */}>
            Cancelar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

## Calendário

```typescript
// src/components/reservations/calendar-view.tsx
import { Calendar } from '@/components/ui/calendar';
import { useReservations } from '@/hooks/use-reservations';
import { useAvailability } from '@/hooks/use-availability';

export function CalendarView() {
  const { data: reservations } = useReservations();
  const { data: availability } = useAvailability();

  return (
    <Calendar
      mode="default"
      selected={reservations?.map(r => r.date)}
      disabled={(date) => {
        // Disable if no availability
        return !availability?.some(a => a.date === date);
      }}
      onSelect={(date) => {
        // Show available slots for date
      }}
    />
  );
}
```

## Validações Críticas

- [ ] Auth guard: apenas membros veem área de membros
- [ ] RBAC: staff só vê backoffice
- [ ] Validação Zod: antes de enviar ao servidor
- [ ] Loading states: indicar fetch em progresso
- [ ] Error boundaries: capturar erros de componentes
- [ ] Mobile responsive: Tailwind @media queries

## Padrões Obrigatórios

1. **Todas páginas** precisam de auth guard
2. **Todos formulários** usam TanStack Form + Zod
3. **Todos dados** buscados com TanStack Query
4. **Todos componentes** reutilizam shadcn/ui
5. **Todos erros** exibem mensagem amigável ao usuário

## UX Guidelines

- Feedback imediato (loading, success, error)
- Confirmação antes de ações destrutivas
- Indicadores de 12h antecedência (remarcação)
- Mostrar créditos disponíveis (avulso)
- Calendário com slots disponíveis em verde

## Testes Críticos

- [ ] Happy path: login → reservar → remarcar → cancelar
- [ ] Validação: form com dados inválidos
- [ ] Auth: sem sessão = redirect para signin
- [ ] RBAC: staff tenta acessar member area
- [ ] Race condition: 2 abas abrem, um reserva, outro vê erro

## Dependências

- `backend-specialist` (server functions)
- `reservations-specialist` (domain logic)

---

**Decisão final**: UI com **type-safe routing**, **validação client + server**, **estado sincronizado**, **feedback claro ao usuário**.
