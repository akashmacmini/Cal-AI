import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { success } from '../utils/response.js';

export async function challengeRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.get('/', async () => {
    const now = new Date();
    const challenges = await prisma.challenge.findMany({
      where: { endsAt: { gt: now } },
      orderBy: { startsAt: 'asc' },
    });

    const withCounts = await Promise.all(challenges.map(async (c) => {
      const count = await prisma.challengeParticipation.count({ where: { challengeId: c.id } });
      return { ...c, participantCount: count };
    }));

    return success(withCounts);
  });

  app.post('/:id/join', async (request) => {
    const { userId } = getAuthUser(request);
    const { id } = request.params as { id: string };

    const participation = await prisma.challengeParticipation.upsert({
      where: { userId_challengeId: { userId, challengeId: id } },
      create: { userId, challengeId: id },
      update: {},
    });

    return success(participation);
  });

  app.get('/:id/status', async (request) => {
    const { userId } = getAuthUser(request);
    const { id } = request.params as { id: string };

    const participation = await prisma.challengeParticipation.findUnique({
      where: { userId_challengeId: { userId, challengeId: id } },
    });

    const challenge = await prisma.challenge.findUniqueOrThrow({ where: { id } });

    return success({ challenge, participation });
  });
}
