import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { StarkZapService, VALIDATORS } from '../services/starkzap.service.js';
import { success } from '../utils/response.js';

const MOCK_MODE = process.env.STARKZAP_MOCK === 'true';

export async function stakingRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.get('/validators', async () => {
    const validators = VALIDATORS.map((v) => ({
      name: v.name,
      stakerAddress: v.stakerAddress,
      logoUrl: v.logoUrl,
    }));
    return success(validators);
  });

  app.get('/pools', async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const starkzap = StarkZapService.getInstance();

    const walletParams = !MOCK_MODE && user.walletId && user.publicKey
      ? {
          walletId: user.walletId,
          publicKey: user.publicKey,
          accessToken: (request.headers.authorization || '').replace('Bearer ', ''),
        }
      : undefined;

    const pools = await Promise.all(
      VALIDATORS.map(async (v) => {
        const poolInfo = await starkzap.getPoolForValidator(v.stakerAddress, walletParams);
        return {
          name: v.name,
          stakerAddress: v.stakerAddress,
          logoUrl: v.logoUrl,
          poolAddress: poolInfo?.poolAddress || null,
        };
      }),
    );

    return success(pools);
  });

  app.post('/stake', async (request) => {
    const { userId } = getAuthUser(request);
    const { poolAddress, amount } = request.body as { poolAddress: string; amount: number };
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const starkzap = StarkZapService.getInstance();
    const walletParams = !MOCK_MODE && user.walletId && user.publicKey
      ? {
          walletId: user.walletId,
          publicKey: user.publicKey,
          accessToken: (request.headers.authorization || '').replace('Bearer ', ''),
        }
      : undefined;

    const txHash = await starkzap.stakeTokens(poolAddress, amount, walletParams);

    // Find which validator this pool belongs to
    const matchingValidator = VALIDATORS.find((v) => poolAddress.includes(v.stakerAddress.slice(0, 8)));
    const poolName = matchingValidator?.name || 'Unknown';

    const position = await prisma.stakingPosition.create({
      data: {
        userId,
        poolAddress,
        poolName,
        stakedAmount: amount,
        txHash,
      },
    });

    return success(position);
  });

  app.get('/positions', async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const positions = await prisma.stakingPosition.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const starkzap = StarkZapService.getInstance();
    const walletParams = !MOCK_MODE && user.walletId && user.publicKey
      ? {
          walletId: user.walletId,
          publicKey: user.publicKey,
          accessToken: (request.headers.authorization || '').replace('Bearer ', ''),
        }
      : undefined;

    // Enrich with live on-chain data
    const enriched = await Promise.all(
      positions.map(async (p) => {
        const livePosition = await starkzap.getStakingPosition(p.poolAddress, walletParams);
        return {
          ...p,
          staked: livePosition.staked,
          apy: livePosition.apy,
          earnedRewards: livePosition.rewards,
        };
      }),
    );

    return success(enriched);
  });

  app.post('/claim', async (request) => {
    const { userId } = getAuthUser(request);
    const { poolAddress } = request.body as { poolAddress: string };
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const starkzap = StarkZapService.getInstance();
    const walletParams = !MOCK_MODE && user.walletId && user.publicKey
      ? {
          walletId: user.walletId,
          publicKey: user.publicKey,
          accessToken: (request.headers.authorization || '').replace('Bearer ', ''),
        }
      : undefined;

    const txHash = await starkzap.claimStakingRewards(poolAddress, walletParams);

    return success({ txHash });
  });

  app.post('/unstake-intent', async (request) => {
    const { userId } = getAuthUser(request);
    const { poolAddress } = request.body as { poolAddress: string };

    return success({ message: 'Unstake intent registered. Withdrawal available in 21 days.', poolAddress });
  });

  app.post('/withdraw', async (request) => {
    const { userId } = getAuthUser(request);
    const { poolAddress } = request.body as { poolAddress: string };

    await prisma.stakingPosition.deleteMany({ where: { userId, poolAddress } });
    return success({ message: 'Withdrawal complete', poolAddress });
  });
}
