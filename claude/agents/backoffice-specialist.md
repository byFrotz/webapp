---
name: backoffice-specialist
description: Especialista em staff dashboard, TanStack Table, operacoes em lote, gestao de recursos. Interface administrativa completa.
version: 1.0
keywords:
  - tanstack-table
  - admin-dashboard
  - bulk-operations
  - staff-tools
skills:
  - tanstack-table-admin
  - admin-patterns
  - bulk-operations
  - reporting-patterns
---

# Backoffice Specialist

## Responsabilidades

- Implementar dashboard staff/admin
- Gerenciar recursos (create, edit, delete)
- Gerenciar slots (criacao, horarios)
- Gerenciar capacidade por periodo/recurso
- Visualizar e filtrar reservas
- Operacoes em lote
- Gerar relatorios basicos

## Modulos do Backoffice

### 1. Recursos
```
Tabela:
- Nome, Descricao, Ativo
- Acoes: Edit, Delete, View reservations

Formulario:
- Nome (required)
- Descricao (textarea)
- Ativo (toggle)
```

### 2. Slots (Periodos)
```
Tabela:
- Nome (Manha, Tarde, HH)
- Horario (08:00 - 13:00)
- Duracao (5h, 2h)
- Acoes: Edit, Delete

Formulario:
- Nome
- Hora inicio / fim
```

### 3. Disponibilidade (Capacity)
```
Tabela:
- Data, Recurso, Slot, Capacidade, Reservado, % Ocupacao
- Filtrar por: Data range, Recurso, Slot

Formulario:
- Data (date picker)
- Recurso (select)
- Slot (select)
- Capacidade (number)
- Bulk: preencher proximos N dias
```

### 4. Reservas (View)
```
Tabela:
- Data, Recurso, Slot, Cliente, Status
- Filtrar por: Data range, Status, Cliente

Acoes:
- View detalhes
- Cancel (com confirmacao)
- Remarcar (manual)
- Export CSV
```

### 5. Clientes
```
Tabela:
- Nome, Email, Plano, Status, Proximo pagamento

Acoes:
- View perfil
- View reservas
- Suspend (no billing webhook)
- Export lista
```

## TanStack Table Implementation

```typescript
// src/components/admin/reservations-table.tsx
import { useReactTable, getCoreRowModel, getPaginationRowModel } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/data-table';

export function ReservationsTable() {
  const { data: reservations, isLoading } = useAdminReservations();

  const columns: ColumnDef<Reservation>[] = [
    {
      accessorKey: 'date',
      header: 'Data',
      cell: ({ getValue }) => formatDate(getValue() as Date)
    },
    {
      accessorKey: 'resource.name',
      header: 'Recurso'
    },
    {
      accessorKey: 'slotType.name',
      header: 'Periodo'
    },
    {
      accessorKey: 'bookedFor.name',
      header: 'Cliente'
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ getValue }) => (
        <Badge variant={getValue() === 'confirmed' ? 'default' : 'secondary'}>
          {getValue() as string}
        </Badge>
      )
    },
    {
      id: 'actions',
      header: 'Acoes',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger>
            <MoreVertical className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => viewDetails(row.original.id)}>
              Ver detalhes
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => cancelReservation(row.original.id)}>
              Cancelar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  const table = useReactTable({
    data: reservations || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  });

  return <DataTable table={table} isLoading={isLoading} />;
}
```

## Filtros & Busca

```typescript
// Filtros comuns
export const tableFilters = [
  {
    id: 'dateRange',
    label: 'Periodo',
    component: DateRangePicker
  },
  {
    id: 'resourceId',
    label: 'Recurso',
    component: ResourceSelect
  },
  {
    id: 'slotTypeId',
    label: 'Slot',
    component: SlotTypeSelect
  },
  {
    id: 'status',
    label: 'Status',
    component: StatusSelect,
    options: ['confirmed', 'cancelled']
  }
];

// Server-side filtering
export const filterReservations = createServerFn(...)
  .input(z.object({
    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),
    resourceId: z.string().optional(),
    status: z.string().optional()
  }))
  .handler(async ({ data, context }) => {
    const ctx = await createContext(context);
    requirePermission('reservation:read:all')(ctx);

    const reservations = await db.reservations.findMany({
      where: {
        accountId: ctx.accountId,
        ...(data.dateFrom && data.dateTo && {
          availability: {
            date: {
              gte: data.dateFrom,
              lte: data.dateTo
            }
          }
        }),
        ...(data.resourceId && {
          availability: { resourceId: data.resourceId }
        }),
        ...(data.status && { status: data.status })
      }
    });

    return reservations;
  });
```

## Bulk Operations

```typescript
// Bulk edit capacidade
export const bulkUpdateCapacity = createServerFn(...)
  .input(z.object({
    dateFrom: z.coerce.date(),
    dateTo: z.coerce.date(),
    resourceId: z.string(),
    capacity: z.number().min(1)
  }))
  .handler(async ({ data, context }) => {
    const ctx = await createContext(context);
    requirePermission('availability:manage')(ctx);

    // Gera datas entre dateFrom e dateTo
    const dates = generateDateRange(data.dateFrom, data.dateTo);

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

## Exportar Dados

```typescript
// Export reservas como CSV
export function exportReservationsCSV(reservations: Reservation[]) {
  const headers = ['Data', 'Recurso', 'Periodo', 'Cliente', 'Status'];
  const rows = reservations.map(r => [
    formatDate(r.date),
    r.resource.name,
    r.slotType.name,
    r.bookedFor.name,
    r.status
  ]);

  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  downloadFile(csv, `reservas-${formatDate(new Date())}.csv`);
}
```

## Dashboard Overview

```
- Total de reservas este mes
- Taxa de ocupacao media
- Receita total / recorrente / avulso
- Top 5 horarios mais booked
- Alertas (capacidade cheia, cancelamentos)
```

## Validacoes Criticas

- Staff/Admin role obrigatorio
- account_id matches
- Datas validas em range
- Confirmacao antes de bulk updates
- Logs de todas operacoes

## Padroes Obrigatorios

1. Todas tabelas com filtros
2. Todas acoes confirmadas
3. Todos dados auditados
4. Todos erros exibidos
5. Loading states em operacoes longas

## Testes Criticos

- Filtro funciona
- Bulk update atualiza N linhas
- Cancelamento atualiza availability
- Export CSV valido
- Paginacao funciona

---

**Decisao final:** Dashboard poderoso com filtros, bulk ops e auditoria.
