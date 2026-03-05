import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { StarkZapService } from '../services/starkzap.service.js';
import { success } from '../utils/response.js';
import { USD_PER_STRK } from '@calai/constants';

const MOCK_MODE = process.env.STARKZAP_MOCK === 'true';

export async function walletRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.get('/balance', async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    if (!user.walletAddress) {
      return success({ strk: 0, usd: 0, address: null });
    }

    const starkzap = StarkZapService.getInstance();
    const walletParams = !MOCK_MODE && user.walletId && user.publicKey
      ? {
          walletId: user.walletId,
          publicKey: user.publicKey,
          accessToken: (request.headers.authorization || '').replace('Bearer ', ''),
        }
      : undefined;

    let strk: number;

    if (MOCK_MODE || !walletParams) {
      // Fallback: sum confirmed rewards from DB as balance
      const totalRewards = await prisma.rewardTransaction.aggregate({
        where: { userId, status: { in: ['PENDING', 'CONFIRMED'] } },
        _sum: { amount: true },
      });
      strk = totalRewards._sum.amount || 0;
    } else {
      // Real: query on-chain balance via StarkZap SDK
      const balance = await starkzap.getBalance(user.walletAddress, walletParams);
      strk = balance.strk;
    }

    return success({
      strk,
      usd: strk * USD_PER_STRK,
      address: user.walletAddress,
    });
  });

  app.get('/address', async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return success({ address: user.walletAddress });
  });

  app.get('/activity', async (request) => {
    const { userId } = getAuthUser(request);
    const { limit = '20', offset = '0' } = request.query as { limit?: string; offset?: string };

    const transactions = await prisma.rewardTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit),
      skip: parseInt(offset),
      include: { foodLog: { select: { foodName: true, inputMethod: true } } },
    });

    return success(transactions);
  });

  app.post('/send', async (request) => {
    const { userId } = getAuthUser(request);
    const { toAddress, amount } = request.body as { toAddress: string; amount: number };
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    if (!user.walletAddress) {
      return { success: false, error: 'No wallet found' };
    }

    const starkzap = StarkZapService.getInstance();
    const walletParams = !MOCK_MODE && user.walletId && user.publicKey
      ? {
          walletId: user.walletId,
          publicKey: user.publicKey,
          accessToken: (request.headers.authorization || '').replace('Bearer ', ''),
        }
      : undefined;

    const txHash = await starkzap.sendTokens(toAddress, amount, walletParams);

    return success({ txHash });
  });
}
