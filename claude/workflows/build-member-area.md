---
name: build-member-area
type: workflow
trigger: "/build-member-area"
agents:
  - frontend-specialist
  - reservations-specialist
  - backend-specialist
  - testing-engineer
estimated_time: "3-4 days"
dependencies:
  - setup-project
  - implement-reservations
description: Constroi area de membros (calendario, reservas, remarcacao).
---

# Workflow: /build-member-area

## Objetivo

Area de membros completa (calendário, criar/remarcar/cancelar reservas).

**Success Criteria:**
- [ ] Calendário renderiza com slots disponíveis
- [ ] Criar reserva funciona
- [ ] Remarcar reserva com 12h rule validado
- [ ] Cancelar reserva funciona
- [ ] UX responsivo + acessivel
- [ ] E2E happy path testa

---

## Step 1: Frontend Specialist UI Components

**Agent:** frontend-specialist

**Tarefas:**
1. Estruturar pastas:
   - `apps/web/src/routes/member/__layout.tsx` (layout)
   - `apps/web/src/routes/member/dashboard.tsx`
   - `apps/web/src/routes/member/reservations/` (index, new, edit)
2. Componentes:
   - CalendarView (visualizar disponibilidade)
   - ReservationCard (exibir reserva)
   - SlotSelector (escolher slot + data)
   - RescheduleForm (remarcacao)
3. Formularios com TanStack Form + Zod
4. Estado com TanStack Query

**Output:**
- `apps/web/src/routes/member/` estrutura
- `apps/web/src/components/reservations/` componentes
- `apps/web/src/hooks/use-reservations.ts` (TanStack Query)

**Componentes obrigatorios:**
```typescript
export function CalendarView() { /* exibir periodos */ }
export function ReservationCard() { /* card individual */ }
export function RescheduleForm() { /* form remarcacao */ }
export function CreateReservationForm() { /* form nova */ }
```

---

## Step 2: Reservations Specialist Calendar Logic

**Agent:** reservations-specialist

**Tarefas:**
1. Criar `packages/domain/calendar.ts`:
   - Gerar datas disponiveis (rolling 90 dias)
   - Listar slots por data/recurso
   - Validar 12h rule (pode remarcar?)
2. Helpers para UI (status, badges, cores)

**Output:**
- `packages/domain/calendar.ts` — calendario logic
- `packages/domain/reservations-helpers.ts` — UI helpers

---

## Step 3: Backend Specialist Server Functions

**Agent:** backend-specialist

**Tarefas:**
1. Expandir `apps/web/src/server/functions/reservations.ts`:
   - `getAvailability()` (listar slots por data)
   - `getMyReservations()` (listar reservas do member)
   - `listReservationsByDate()` (calendario)
2. Integrar com domain logic
3. RBAC: member só ve suas reservas

**Output:**
- Expandir reservations.ts com novas functions

---

## Step 4: Testing Engineer E2E Tests

**Agent:** testing-engineer

**Tarefas:**
1. E2E: login member → ver calendar → criar reserva
2. E2E: remarcar com 12h validacao (should fail < 12h)
3. E2E: cancelar reserva → slot libera
4. E2E: race condition (2 members simultâneo)

**Output:**
- `tests/e2e/member-flow.spec.ts` — complete flow
- `tests/e2e/calendar.spec.ts` — calendar interactions

**E2E Happy Path:**
```typescript
test('member: signin → reserve → reschedule → cancel', async ({ page }) => {
  // 1. Login
  await page.goto('/signin');
  await login(page, 'member@test.com');

  // 2. Go to member area
  await page.goto('/member/dashboard');
  expect(await page.locator('text=Dashboard').isVisible()).toBeTruthy();

  // 3. Navigate to reservations
  await page.click('a:has-text("Minhas Reservas")');

  // 4. Create new reservation
  await page.click('button:has-text("Nova Reserva")');
  await page.click('button:has-text("Disponivel")'); // Available day
  await page.selectOption('[name="slot"]', 'slot-1');
  await page.click('button:has-text("Confirmar")');
  expect(await page.locator('text=Reserva confirmada').isVisible()).toBeTruthy();

  // 5. Reschedule
  await page.click('button:has-text("Remarcar")');
  await page.click('button:has-text("Outro dia")');
  await page.click('button:has-text("Confirmar")');

  // 6. Cancel
  await page.click('button:has-text("Cancelar")');
  await page.click('button:has-text("Sim, cancelar")');
  expect(await page.locator('text=Cancelada').isVisible()).toBeTruthy();
});
```

---

## Step 5: Integration com Entitlements

**Tarefas (reservations-specialist + backend-specialist):**
1. Validar entitlements antes de criar reserva
   - Member tem periodos disponiveis?
   - Plano ainda valido?
2. Decrementar creditos apos reserva (avulso)
3. Bloquear se entitlements suspensos

---

## Checklist (Obrigatorio)

```
[ ] Calendario renderiza
[ ] Slots disponiveis exibidos
[ ] Criar reserva funciona
[ ] 12h rule validado (UI feedback)
[ ] Remarcar funciona
[ ] Cancelar funciona + slot libera
[ ] Entitlements validadas
[ ] UX responsivo (mobile + desktop)
[ ] E2E happy path passa
[ ] E2E race condition testa
[ ] TypeScript compiles
[ ] Sem console errors
```

---

## Proximo Passo

→ `/create-backoffice` (Sprint 5)

---

**Created:** 2026-02-03
