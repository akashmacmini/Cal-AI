import { prisma } from '../config/database.js';

export async function resetBrokenStreaks() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);

  await prisma.streak.updateMany({
    where: {
      lastLogDate: { lt: yesterday },
      currentStreak: { gt: 0 },
    },
    data: {
      currentStreak: 0,
      multiplier: 1.0,
    },
  });
}
