import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { success } from '../utils/response.js';

export async function weightRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.post('/', async (request) => {
    const { userId } = getAuthUser(request);
    const { weightKg } = request.body as { weightKg: number };

    const entry = await prisma.weightEntry.create({
      data: { userId, weightKg },
    });

    // Also update user's current weight
    await prisma.user.update({ where: { id: userId }, data: { weightKg } });

    return success(entry);
  });

  app.get('/history', async (request) => {
    const { userId } = getAuthUser(request);
    const entries = await prisma.weightEntry.findMany({
      where: { userId },
      orderBy: { recordedAt: 'desc' },
      take: 90,
    });
    return success(entries);
  });
}
