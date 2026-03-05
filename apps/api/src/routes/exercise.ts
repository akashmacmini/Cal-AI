import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { success } from '../utils/response.js';

export async function exerciseRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.post('/', async (request) => {
    const { userId } = getAuthUser(request);
    const body = request.body as any;

    const log = await prisma.exerciseLog.create({
      data: {
        userId,
        exerciseType: body.exerciseType,
        name: body.name,
        durationMin: body.durationMin,
        caloriesBurned: body.caloriesBurned,
      },
    });

    return success(log);
  });

  app.get('/', async (request) => {
    const { userId } = getAuthUser(request);
    const { date } = request.query as { date?: string };

    const where: any = { userId };
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      where.createdAt = { gte: start, lt: end };
    }

    const logs = await prisma.exerciseLog.findMany({ where, orderBy: { createdAt: 'desc' } });
    return success(logs);
  });
}
