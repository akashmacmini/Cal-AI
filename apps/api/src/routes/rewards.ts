import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { success } from '../utils/response.js';

export async function rewardRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.get('/history', async (request) => {
    const { userId } = getAuthUser(request);
    const rewards = await prisma.rewardTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return success(rewards);
  });

  app.get('/streak', async (request) => {
    const { userId } = getAuthUser(request);
    const streak = await prisma.streak.findUnique({ where: { userId } });
    return success(streak || { currentStreak: 0, longestStreak: 0, multiplier: 1.0 });
  });

  app.get('/earnings', async (request) => {
    const { userId } = getAuthUser(request);
    const { period = 'weekly' } = request.query as { period?: string };

    const now = new Date();
    let start: Date;

    switch (period) {
      case 'daily':
        start = new Date(now);
        start.setDate(start.getDate() - 7);
        break;
      case 'monthly':
        start = new Date(now);
        start.setMonth(start.getMonth() - 6);
        break;
      default: // weekly
        start = new Date(now);
        start.setDate(start.getDate() - 28);
    }

    const rewards = await prisma.rewardTransaction.findMany({
      where: { userId, createdAt: { gte: start } },
      orderBy: { createdAt: 'asc' },
    });

    const breakdown = { mealLogs: 0, streakBonuses: 0, dailyCompletion: 0, referrals: 0, challenges: 0 };
    for (const r of rewards) {
      switch (r.type) {
        case 'MEAL_LOG': case 'CONFIRMED_ESTIMATE': breakdown.mealLogs += r.amount; break;
        case 'STREAK_BONUS': breakdown.streakBonuses += r.amount; break;
        case 'DAILY_COMPLETION': breakdown.dailyCompletion += r.amount; break;
        case 'REFERRAL_BONUS': breakdown.referrals += r.amount; break;
        case 'CHALLENGE_REWARD': breakdown.challenges += r.amount; break;
      }
    }

    const total = rewards.reduce((sum, r) => sum + r.amount, 0);

    // Group by date
    const data: Record<string, number> = {};
    for (const r of rewards) {
      const key = r.createdAt.toISOString().split('T')[0];
      data[key] = (data[key] || 0) + r.amount;
    }

    return success({
      period,
      data: Object.entries(data).map(([date, amount]) => ({ date, amount })),
      breakdown,
      total,
    });
  });
}
