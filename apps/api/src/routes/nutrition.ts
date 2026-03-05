import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { success } from '../utils/response.js';

export async function nutritionRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.get('/daily', async (request) => {
    const { userId } = getAuthUser(request);
    const { date } = request.query as { date?: string };

    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const logs = await prisma.foodLog.findMany({
      where: { userId, createdAt: { gte: targetDate, lt: nextDay } },
    });

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const consumed = logs.reduce(
      (acc, log) => ({
        calories: acc.calories + log.confirmedCalories,
        proteinG: acc.proteinG + log.proteinG,
        carbsG: acc.carbsG + log.carbsG,
        fatG: acc.fatG + log.fatG,
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
    );

    return success({
      date: targetDate.toISOString().split('T')[0],
      consumed,
      goals: {
        calories: user.dailyCalories,
        proteinG: user.proteinG,
        carbsG: user.carbsG,
        fatG: user.fatG,
      },
      remaining: {
        calories: user.dailyCalories - consumed.calories,
        proteinG: user.proteinG - consumed.proteinG,
        carbsG: user.carbsG - consumed.carbsG,
        fatG: user.fatG - consumed.fatG,
      },
      mealCount: logs.length,
    });
  });

  app.get('/weekly', async (request) => {
    const { userId } = getAuthUser(request);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const logs = await prisma.foodLog.findMany({
      where: { userId, createdAt: { gte: start, lte: end } },
      orderBy: { createdAt: 'asc' },
    });

    const days: Record<string, { calories: number; proteinG: number; carbsG: number; fatG: number }> = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      days[d.toISOString().split('T')[0]] = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
    }

    for (const log of logs) {
      const key = log.createdAt.toISOString().split('T')[0];
      if (days[key]) {
        days[key].calories += log.confirmedCalories;
        days[key].proteinG += log.proteinG;
        days[key].carbsG += log.carbsG;
        days[key].fatG += log.fatG;
      }
    }

    return success(Object.entries(days).map(([date, data]) => ({ date, ...data })));
  });

  app.get('/health-score', async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const streak = await prisma.streak.findUnique({ where: { userId } });

    // Simple health score: based on streak and consistency
    const streakScore = Math.min((streak?.currentStreak || 0) * 5, 40);
    const baseScore = 50;
    const score = Math.min(baseScore + streakScore, 100);

    return success({ score, factors: { consistency: streakScore, base: baseScore } });
  });
}
