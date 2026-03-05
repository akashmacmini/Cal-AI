import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { REWARD_AMOUNTS } from '@calai/constants';
import { success } from '../utils/response.js';

export async function referralRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.get('/code', async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return success({ code: user.referralCode });
  });

  app.post('/apply', async (request) => {
    const { userId } = getAuthUser(request);
    const { code } = request.body as { code: string };

    const referrer = await prisma.user.findFirst({ where: { referralCode: code } });
    if (!referrer) {
      return { success: false, error: 'Invalid referral code' };
    }
    if (referrer.id === userId) {
      return { success: false, error: 'Cannot refer yourself' };
    }

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.referredById) {
      return { success: false, error: 'Already applied a referral code' };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { referredById: referrer.id },
    });

    // Give referee welcome bonus
    await prisma.rewardTransaction.create({
      data: {
        userId,
        type: 'REFERRAL_BONUS',
        amount: REWARD_AMOUNTS.REFERRAL_REFEREE,
        status: 'PENDING',
      },
    });

    return success({ message: 'Referral code applied!' });
  });

  app.get('/stats', async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const referrals = await prisma.user.findMany({
      where: { referredById: userId },
      select: { displayName: true, createdAt: true },
    });

    const referralRewards = await prisma.rewardTransaction.aggregate({
      where: { userId, type: 'REFERRAL_BONUS' },
      _sum: { amount: true },
    });

    return success({
      code: user.referralCode,
      totalReferred: referrals.length,
      totalEarned: referralRewards._sum.amount || 0,
    });
  });

  app.get('/friends', async (request) => {
    const { userId } = getAuthUser(request);

    const friends = await prisma.user.findMany({
      where: { referredById: userId },
      select: { displayName: true, createdAt: true },
    });

    return success(friends.map((f) => ({
      displayName: f.displayName || 'Anonymous',
      joinedAt: f.createdAt.toISOString(),
    })));
  });
}
