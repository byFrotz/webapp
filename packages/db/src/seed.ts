import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import { db } from './index';
import { accounts, resources, slotTypes, plans } from './schema';

async function seed() {
  console.log('Seeding database...');

  try {
    // Create demo account
    const [demoAccount] = await db
      .insert(accounts)
      .values({
        name: 'Cazamais Demo',
        slug: 'cazamais-demo'
      })
      .returning();

    console.log('✓ Created demo account:', demoAccount!.id);

    // Create resource (coworking space)
    const [coworkingResource] = await db
      .insert(resources)
      .values({
        accountId: demoAccount!.id,
        name: 'Coworking Principal',
        description: 'Espaço principal de coworking'
      })
      .returning();

    console.log('✓ Created resource:', coworkingResource!.id);

    // Create slot types
    const slotTypesData = [
      { name: 'Manhã', startTime: '08:00:00', endTime: '13:00:00', duration: 300 },
      { name: 'Tarde', startTime: '13:00:00', endTime: '18:00:00', duration: 300 },
      { name: 'HH', startTime: '18:00:00', endTime: '20:00:00', duration: 120 }
    ];

    for (const slotData of slotTypesData) {
      const [slot] = await db
        .insert(slotTypes)
        .values({
          accountId: demoAccount!.id,
          ...slotData
        })
        .returning();
      console.log(`✓ Created slot type: ${slot!.name}`);
    }

    // Create plans (recurring)
    const recurringPlans = [
      { name: '1 período/semana', periodsPerWeek: 1, priceInCents: 12600 },
      { name: '2 períodos/semana', periodsPerWeek: 2, priceInCents: 21600 },
      { name: '3 períodos/semana', periodsPerWeek: 3, priceInCents: 32400 },
      { name: '4 períodos/semana', periodsPerWeek: 4, priceInCents: 36000 },
      { name: '5 períodos/semana', periodsPerWeek: 5, priceInCents: 45000 },
      { name: '10 períodos/semana', periodsPerWeek: 10, priceInCents: 66000 }
    ];

    for (const planData of recurringPlans) {
      const [plan] = await db
        .insert(plans)
        .values({
          accountId: demoAccount!.id,
          type: 'recurring',
          ...planData
        })
        .returning();
      console.log(`✓ Created recurring plan: ${plan!.name}`);
    }

    // Create plans (avulso)
    const avulsoPlans = [
      { name: 'Avulso 1 período', credits: 1, priceInCents: 5500 },
      { name: 'Avulso 5 períodos', credits: 5, priceInCents: 23100 },
      { name: 'Avulso 10 períodos', credits: 10, priceInCents: 34100 }
    ];

    for (const planData of avulsoPlans) {
      const [plan] = await db
        .insert(plans)
        .values({
          accountId: demoAccount!.id,
          type: 'avulso',
          validityDays: 60,
          ...planData
        })
        .returning();
      console.log(`✓ Created avulso plan: ${plan!.name}`);
    }

    console.log('\n✅ Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
