import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { calculateAndDistributeReward } from '../services/reward.service.js';
import { success } from '../utils/response.js';

export async function foodLogRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.post('/', async (request) => {
    const { userId } = getAuthUser(request);
    const body = request.body as any;

    const foodLog = await prisma.foodLog.create({
      data: {
        userId,
        mealType: body.mealType,
        inputMethod: body.inputMethod,
        foodName: body.foodName,
        imageUrl: body.imageUrl,
        aiCalories: body.aiCalories,
        confirmedCalories: body.confirmedCalories,
        proteinG: body.macros?.proteinG || 0,
        carbsG: body.macros?.carbsG || 0,
        fatG: body.macros?.fatG || 0,
        fiberG: body.macros?.fiberG,
        sugarG: body.macros?.sugarG,
        userConfirmed: body.userConfirmed || false,
        servingSize: body.servingSize,
        servingCount: body.servingCount || 1,
      },
    });

    // Calculate and distribute rewards asynchronously
    const rewardResult = await calculateAndDistributeReward(
      userId,
      foodLog.id,
      body.inputMethod,
      body.userConfirmed || false
    );

    return success({
      foodLog,
      rewardEarned: rewardResult.totalReward,
      rewardBreakdown: rewardResult.breakdown,
      newStreak: rewardResult.newStreak,
    });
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

    const logs = await prisma.foodLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return success(logs);
  });

  app.put('/:id', async (request) => {
    const { userId } = getAuthUser(request);
    const { id } = request.params as { id: string };
    const body = request.body as any;

    const foodLog = await prisma.foodLog.updateMany({
      where: { id, userId },
      data: {
        foodName: body.foodName,
        confirmedCalories: body.confirmedCalories,
        proteinG: body.macros?.proteinG,
        carbsG: body.macros?.carbsG,
        fatG: body.macros?.fatG,
        userConfirmed: body.userConfirmed,
        servingSize: body.servingSize,
        servingCount: body.servingCount,
      },
    });

    return success(foodLog);
  });

  app.delete('/:id', async (request) => {
    const { userId } = getAuthUser(request);
    const { id } = request.params as { id: string };

    await prisma.foodLog.deleteMany({ where: { id, userId } });
    return success({ deleted: true });
  });

  app.post('/analyze', async (request) => {
    // Mock AI analysis
    const mockResults = [
      { foodName: 'Grilled Chicken Breast', calories: 280, macros: { calories: 280, proteinG: 42, carbsG: 0, fatG: 12 }, servingSize: '6 oz', confidence: 0.92 },
      { foodName: 'Caesar Salad', calories: 350, macros: { calories: 350, proteinG: 15, carbsG: 18, fatG: 24 }, servingSize: '1 bowl', confidence: 0.87 },
      { foodName: 'Avocado Toast', calories: 320, macros: { calories: 320, proteinG: 8, carbsG: 30, fatG: 18 }, servingSize: '2 slices', confidence: 0.90 },
      { foodName: 'Protein Smoothie', calories: 280, macros: { calories: 280, proteinG: 30, carbsG: 35, fatG: 5 }, servingSize: '16 oz', confidence: 0.85 },
      { foodName: 'Pasta Bolognese', calories: 520, macros: { calories: 520, proteinG: 25, carbsG: 58, fatG: 18 }, servingSize: '1 plate', confidence: 0.88 },
    ];

    const result = mockResults[Math.floor(Math.random() * mockResults.length)];
    return success(result);
  });
}
