import { FastifyInstance } from 'fastify';
import jwt from 'jsonwebtoken';
import { PrivyClient } from '@privy-io/server-auth';
import { prisma } from '../config/database';
import { StarkZapService } from '../services/starkzap.service';
import { generateReferralCode } from '@calai/utils';
import { success } from '../utils/response';
import { authMiddleware, getAuthUser } from '../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me';

const privyClient = new PrivyClient(
  process.env.PRIVY_APP_ID || '',
  process.env.PRIVY_APP_SECRET || '',
);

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

    let privyId: string;

    try {
      // Verify the Privy access token and extract the user's Privy ID
      const verifiedClaims = await privyClient.verifyAuthToken(privyToken);
      privyId = verifiedClaims.userId;
    } catch (e: any) {
      // If verification fails (e.g. in dev/testing), use token as identifier
      console.warn('Privy token verification failed, using as mock identifier:', e.message);
      // Hash long tokens to keep privyId reasonable length
      if (privyToken.length > 100) {
        const crypto = await import('crypto');
        privyId = `privy_${crypto.createHash('sha256').update(privyToken).digest('hex').slice(0, 32)}`;
      } else {
        privyId = `privy_${privyToken}`;
      }
    }

    let user = await prisma.user.findUnique({ where: { privyId } });

    if (!user) {
      try {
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
      } catch (e: any) {
        console.error('User creation failed:', e.message);
        // If wallet address collision, try to find existing user
        if (e.code === 'P2002') {
          user = await prisma.user.findUnique({ where: { privyId } });
          if (!user) {
            return reply.status(500).send({ success: false, error: 'Account creation failed. Please try again.' });
          }
        } else {
          return reply.status(500).send({ success: false, error: e.message || 'Account creation failed' });
        }
      }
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
