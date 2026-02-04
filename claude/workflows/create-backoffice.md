---
name: create-backoffice
type: workflow
trigger: "/create-backoffice"
agents:
  - backoffice-specialist
  - backend-specialist
  - database-architect
  - testing-engineer
estimated_time: "3-4 days"
dependencies:
  - setup-project
description: Dashboard administrativo staff (recursos, slots, capacidade, reservas).
---

# Workflow: /create-backoffice

## Objetivo

Dashboard completo para staff/admin (tabelas, filtros, bulk operations).

**Success Criteria:**
- [ ] Tabelas com TanStack Table renderizam
- [ ] Filtros funcionam (data range, recurso, status)
- [ ] Bulk operations (atualizar capacidade em lote)
- [ ] Export CSV
- [ ] RBAC: member nao acessa
- [ ] Todas operacoes auditadas

---

## Step 1: Backoffice Specialist Tabelas

**Agent:** backoffice-specialist

**Tarefas:**
1. Criar `apps/web/src/routes/staff/__layout.tsx` (layout)
2. Componentes tabelas:
   - ReservationsTable (listar reservas)
   - ResourcesTable (recursos)
   - SlotsTable (periodos)
   - CustomersTable (clientes)
   - AvailabilityTable (capacidade)
3. Implementar com TanStack Table
4. Adicionar filtros + sorting + paginacao

**Output:**
- `apps/web/src/routes/staff/` estrutura
- `apps/web/src/components/admin/` tabelas

**Tabelas obrigatorias:**
```typescript
export function ReservationsTable() { /* list reservas */ }
export function AvailabilityTable() { /* list + edit capacidade */ }
export function CustomersTable() { /* list clientes */ }
export function ResourcesTable() { /* CRUD recursos */ }
```

---

## Step 2: Backend Specialist Admin Server Functions

**Agent:** backend-specialist

**Tarefas:**
1. Criar `apps/web/src/server/functions/admin.ts`:
   - `getReservations()` (com filtros)
   - `getAvailability()` (com filtros)
   - `getCustomers()`
   - `createResource()`, `updateResource()`
   - `bulkUpdateCapacity()` (100 linhas, 1 request)
   - `exportReservationsCSV()`
2. Server-side filtering + sorting (nao client-side)
3. RBAC: requireRole('staff', 'admin')
4. Paginacao (limit 50)

**Output:**
- `apps/web/src/server/functions/admin.ts` — admin functions

**Bulk Update Pattern:**
```typescript
export const bulkUpdateCapacity = createServerFn(...)
  .input(z.object({
    dateFrom: z.coerce.date(),
    dateTo: z.coerce.date(),
    resourceId: z.string(),
    capacity: z.number().min(1)
  }))
  .handler(async ({ data, context }) => {
    const ctx = await createContext(context);
    requireRole('staff', 'admin')(ctx);

    // Generate dates range
    const dates = generateDateRange(data.dateFrom, data.dateTo);

    // Bulk update
    const updates = await Promise.all(
      dates.map(date =>
        db.availability.update({
          where: {
            accountId_resourceId_slotTypeId_date: {
              accountId: ctx.accountId,
              resourceId: data.resourceId,
              date
            }
          },
          data: { capacity: data.capacity }
        })
      )
    );

    return { updated: updates.length };
  });
```

---

## Step 3: Database Architect Query Optimization

**Agent:** database-architect

**Tarefas:**
1. Validar indices para queries admin:
   - reservations: (accountId, status, date)
   - availability: (accountId, resourceId, date)
   - customers: (accountId, email)
2. Verificar query plans (EXPLAIN ANALYZE)
3. Paginacao (OFFSET/LIMIT)

**Output:**
- Indices validados
- Query performance benchmarked

---

## Step 4: Testing Engineer Admin Tests

**Agent:** testing-engineer

**Tarefas:**
1. E2E: staff login → ver tabelas
2. E2E: aplicar filtro data range
3. E2E: bulk update capacidade
4. E2E: export CSV
5. E2E: member tenta acessar admin → denied
6. Unit tests: filtering logic

**Output:**
- `tests/e2e/staff-flow.spec.ts`
- `tests/integration/admin-functions.test.ts`

---

## Step 5: Auditoria de Operacoes

**Tarefas:**
1. Log: toda acao admin em auditLog
   - Criar/editar/deletar recursos
   - Atualizar capacidade
   - Cancelar reserva
2. Exibir "Cancelada por admin (motivo)" em reservations

---

## Checklist (Obrigatorio)

```
[ ] Tabelas renderizam (TanStack Table)
[ ] Filtros funcionam (data range, status, recurso)
[ ] Sorting funciona
[ ] Paginacao funciona
[ ] Bulk operations funcionam
[ ] Export CSV valido
[ ] RBAC enforced (member denied)
[ ] Todas operacoes auditadas
[ ] E2E happy path passa
[ ] TypeScript compiles
[ ] Sem console errors
```

---

## Proximo Passo

→ Production Readiness (Sprint 6+)

---

**Created:** 2026-02-03
