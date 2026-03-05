import { FastifyInstance } from 'fastify';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database.js';
import { StarkZapService } from '../services/starkzap.service.js';
import { generateReferralCode } from '@calai/utils';
import { success } from '../utils/response.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me';

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', async (request, reply) => {
    const { privyToken, walletId, publicKey } = request.body as {
      privyToken: string;
      walletId?: string;
      publicKey?: string;
    };

    if (!privyToken) {
      return reply.status(400).send({ success: false, error: 'privyToken is required' });
    }

    // In production: verify with Privy server SDK
    // For now, use privyToken as a mock user identifier
    const privyId = `privy_${privyToken}`;

    let user = await prisma.user.findUnique({ where: { privyId } });
    const isNewUser = !user;

    if (!user) {
      const starkzap = StarkZapService.getInstance();
      const result = await starkzap.createWallet({
        privyId,
        walletId,
        publicKey,
        accessToken: privyToken,
      });

      user = await prisma.user.create({
        data: {
          privyId,
          walletAddress: result.address,
          walletId: result.walletId || null,
          publicKey: result.publicKey || null,
          referralCode: generateReferralCode(),
        },
      });

      // Create initial streak record
      await prisma.streak.create({
        data: { userId: user.id, currentStreak: 0, longestStreak: 0, multiplier: 1.0 },
      });
    }

    const token = jwt.sign(
      { userId: user.id, privyId: user.privyId },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id, privyId: user.privyId },
      JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    return success({
      token,
      refreshToken,
      user,
      needsOnboarding: !user.onboardingComplete,
    });
  });

  app.post('/refresh', async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };

    try {
      const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as { userId: string; privyId: string };
      const token = jwt.sign(
        { userId: payload.userId, privyId: payload.privyId },
        JWT_SECRET,
        { expiresIn: '15m' }
      );
      return success({ token });
    } catch {
      return reply.status(401).send({ success: false, error: 'Invalid refresh token' });
    }
  });

  app.get('/me', { preHandler: authMiddleware }, async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { streak: true },
    });
    return success(user);
  });
}
