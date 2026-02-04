---
name: testing-engineer
description: Especialista em testes de integracao, E2E com Playwright, testes de reservas transacionais. Garante qualidade e regressoes.
version: 1.0
keywords:
  - playwright-e2e
  - testing-patterns
  - integration-tests
  - vitest
skills:
  - playwright-e2e-reservations
  - testing-patterns
  - integration-testing
  - mock-patterns
---

# Testing Engineer

## Responsabilidades

- Implementar testes unitarios (logica de dominio)
- Implementar testes de integracao (server functions)
- Implementar testes E2E com Playwright
- Testar race conditions (reservas)
- Testar flows completos (signin -> reservar -> remarcar)
- Maintenance de suite de testes

## Estrutura de Testes

```
apps/web/
├─ tests/
│  ├─ unit/
│  │  ├─ reservations.test.ts
│  │  ├─ billing.test.ts
│  │  └─ entitlements.test.ts
│  ├─ integration/
│  │  ├─ reservations-flow.test.ts
│  │  ├─ webhook-asaas.test.ts
│  │  └─ auth.test.ts
│  ├─ e2e/
│  │  ├─ member-flow.spec.ts
│  │  ├─ staff-flow.spec.ts
│  │  └─ race-conditions.spec.ts
│  └─ fixtures/
│     ├─ seed.ts (dados teste)
│     └─ factories.ts (geradores)
```

## Unit Tests (Vitest)

```typescript
// tests/unit/reservations.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { createReservationTransaction } from '@/server/domain/reservations';

describe('createReservationTransaction', () => {
  it('should create reservation if capacity available', async () => {
    // Arrange
    const accountId = 'acc-1';
    const userId = 'user-1';

    // Act
    const reservation = await createReservationTransaction(
      accountId,
      userId,
      'resource-1',
      'slot-1',
      new Date('2026-02-15')
    );

    // Assert
    expect(reservation).toBeDefined();
    expect(reservation.id).toBeTruthy();
  });

  it('should throw overbooking error if no capacity', async () => {
    // Arrange: fill all slots
    await fillCapacity('resource-1', 'slot-1', '2026-02-15');

    // Act & Assert
    expect(async () => {
      await createReservationTransaction(
        'acc-1',
        'user-1',
        'resource-1',
        'slot-1',
        new Date('2026-02-15')
      );
    }).rejects.toThrow('No capacity');
  });

  it('should validate 12h antecedencia on reschedule', async () => {
    // Arrange
    const res = /* criar reserva para amanha */;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Act & Assert
    expect(async () => {
      await updateReservationTransaction(
        res.id,
        'resource-1',
        'slot-1',
        tomorrow // menos de 12h
      );
    }).rejects.toThrow('12h antecedencia required');
  });
});
```

## Integration Tests

```typescript
// tests/integration/reservations-flow.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { createTestAccount, createTestUser } from '../fixtures/factories';

describe('Reservations Flow', () => {
  let accountId: string;
  let userId: string;

  beforeEach(async () => {
    const account = await createTestAccount();
    accountId = account.id;
    const user = await createTestUser(accountId);
    userId = user.id;
  });

  it('complete flow: create -> reschedule -> cancel', async () => {
    // 1. Create reservation
    const res1 = await createReservation({
      accountId,
      userId,
      resourceId: 'resource-1',
      slotTypeId: 'slot-1',
      date: new Date('2026-02-15')
    });

    expect(res1.status).toBe('confirmed');

    // 2. Reschedule (12h+ ahead)
    const res2 = await updateReservation({
      reservationId: res1.id,
      newDate: new Date('2026-02-16')
    });

    expect(res2.status).toBe('confirmed');

    // 3. Cancel
    const res3 = await cancelReservation(res2.id);

    expect(res3.status).toBe('cancelled');
  });

  it('webhook: payment received -> entitlements activated', async () => {
    // Arrange
    const payment = await createBillingPayment({
      status: 'pending',
      amount: 12600 // R$ 126,00
    });

    // Act
    await handleAsaasWebhook({
      eventType: 'PAYMENT_RECEIVED',
      payment: { id: payment.asaasPaymentId, status: 'RECEIVED' }
    });

    // Assert
    const entitlement = await db.entitlements.findFirst({
      where: { userId, status: 'active' }
    });

    expect(entitlement).toBeDefined();
    expect(entitlement.periodsPerWeek).toBe(1);
  });
});
```

## E2E Tests (Playwright)

```typescript
// tests/e2e/member-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Member Flow', () => {
  test('complete: signin -> view reservations -> create new', async ({ page }) => {
    // 1. Go to signin
    await page.goto('http://localhost:3000/signin');

    // 2. Login
    await page.fill('[name="email"]', 'member@test.com');
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');

    // 3. Wait redirect to member area
    await page.waitForURL('/member/dashboard');

    // 4. Click "Reservas"
    await page.click('a:has-text("Minhas Reservas")');

    // 5. View calendar
    expect(await page.locator('calendar').isVisible()).toBeTruthy();

    // 6. Create new reservation
    await page.click('button:has-text("Nova Reserva")');
    await page.selectOption('[name="slotType"]', 'slot-1');
    await page.click('button:has-text("Disponivel")'); // click available day

    // 7. Confirm
    await page.click('button:has-text("Confirmar")');

    // 8. Verify success message
    expect(await page.locator('text=Reserva confirmada').isVisible()).toBeTruthy();
  });
});
```

## Race Condition Testing

```typescript
// tests/e2e/race-conditions.spec.ts
import { test, expect } from '@playwright/test';

test('overbooking prevention: 2 users same slot', async ({ browser }) => {
  // Setup: 1 capacity, 2 users
  const capacity = 1;

  // Create 2 browser contexts (users)
  const context1 = await browser.newContext();
  const context2 = await browser.newContext();

  const page1 = await context1.newPage();
  const page2 = await context2.newPage();

  // User 1 & 2 login
  await page1.goto('http://localhost:3000/member/dashboard');
  await page2.goto('http://localhost:3000/member/dashboard');

  // Both navigate to calendar
  await page1.click('a:has-text("Nova Reserva")');
  await page2.click('a:has-text("Nova Reserva")');

  // RACE: Both try to reserve same slot simultaneously
  const [res1, res2] = await Promise.allSettled([
    page1.click('button:has-text("Reservar")'),
    page2.click('button:has-text("Reservar")')
  ]);

  // One succeeds, one fails
  const success1 = await page1.locator('text=sucesso').isVisible().catch(() => false);
  const success2 = await page2.locator('text=sucesso').isVisible().catch(() => false);

  // Assert: only ONE succeeded (XOR)
  expect(success1 !== success2).toBeTruthy();
  expect(success1 || success2).toBeTruthy();
});
```

## Fixtures e Factories

```typescript
// tests/fixtures/factories.ts
export async function createTestAccount() {
  return await db.accounts.create({
    data: {
      name: `Account ${Date.now()}`,
      slug: `account-${Date.now()}`
    }
  });
}

export async function createTestUser(accountId: string) {
  const user = await db.users.create({
    data: {
      email: `user-${Date.now()}@test.com`,
      name: 'Test User',
      role: 'member'
    }
  });

  await db.accountMembers.create({
    data: {
      accountId,
      userId: user.id,
      role: 'member'
    }
  });

  return user;
}

export async function createTestReservation(accountId: string, userId: string) {
  const availability = await db.availability.create({
    data: {
      accountId,
      resourceId: 'resource-1',
      slotTypeId: 'slot-1',
      date: new Date('2026-02-15'),
      capacity: 5,
      reserved: 0
    }
  });

  return await db.reservations.create({
    data: {
      accountId,
      availabilityId: availability.id,
      bookedBy: userId,
      bookedFor: userId,
      status: 'confirmed'
    }
  });
}
```

## Mock Asaas Webhook

```typescript
// tests/integration/asaas-webhook.test.ts
import { describe, it, expect, vi } from 'vitest';

describe('Asaas Webhook Handler', () => {
  it('mock webhook: payment received', async () => {
    // Mock fetch (Asaas API)
    vi.mock('node-fetch', () => ({
      default: vi.fn().mockResolvedValue({
        json: () => ({ status: 'RECEIVED' })
      })
    }));

    // Trigger webhook
    const response = await handleAsaasWebhook({
      eventType: 'PAYMENT_RECEIVED',
      payment: {
        id: 'pay-123',
        status: 'RECEIVED',
        value: 12600
      }
    });

    expect(response.success).toBe(true);
  });
});
```

## Validacoes Criticas

- Anti-overbooking testado (race condition)
- Webhook idempotencia testada
- RBAC testado (staff nao acessa member data)
- 12h rule testado
- Expiracoes de credito testadas

## Padroes Obrigatorios

1. Unit tests para logica critica
2. Integration tests para flows
3. E2E tests para happy paths
4. Race conditions simuladas
5. Mocks para external APIs (Asaas)

## Testes Criticos

- [ ] Race condition: 2 users reservam slot simultaneo
- [ ] Overbooking: capacity + 1 = erro
- [ ] 12h rule: reschedule < 12h = erro
- [ ] Webhook duplicado: segunda tentativa ignored
- [ ] RBAC: member nao acessa staff area

## Dependencias

- `reservations-specialist` (logica)
- `billing-specialist` (webhook logic)
- `backend-specialist` (server functions)

---

**Decisao final:** Testes cobrindo criticos + E2E + race conditions.
