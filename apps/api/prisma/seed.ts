import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  // Create sample challenges
  const now = new Date();
  const nextMonth = new Date(now);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  await prisma.challenge.createMany({
    data: [
      {
        brandName: 'Chobani',
        title: 'Yogurt Week Challenge',
        description: 'Log yogurt meals for 7 days straight',
        targetFood: 'yogurt',
        rewardAmount: 25.0,
        startsAt: now,
        endsAt: nextMonth,
      },
      {
        brandName: 'Whole Foods',
        title: 'Clean Eating Challenge',
        description: 'Log 5 salads in one week',
        targetFood: 'salad',
        rewardAmount: 30.0,
        startsAt: now,
        endsAt: nextMonth,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completed');
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
