import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { calculateBMR, calculateTDEE, calculateGoalCalories, calculateMacroSplit } from '@calai/utils';
import { success } from '../utils/response.js';

export async function userRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.put('/profile', async (request) => {
    const { userId } = getAuthUser(request);
    const body = request.body as any;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        displayName: body.displayName,
        gender: body.gender,
        age: body.age,
        heightCm: body.heightCm,
        weightKg: body.weightKg,
        goalWeightKg: body.goalWeightKg,
        goal: body.goal,
        goalSpeed: body.goalSpeed,
        workoutFrequency: body.workoutFrequency,
        barriers: body.barriers,
        discoverySource: body.discoverySource,
      },
    });

    return success(user);
  });

  app.put('/nutrition-goals', async (request) => {
    const { userId } = getAuthUser(request);
    const body = request.body as { dailyCalories: number; proteinG: number; carbsG: number; fatG: number; waterMl: number };

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        dailyCalories: body.dailyCalories,
        proteinG: body.proteinG,
        carbsG: body.carbsG,
        fatG: body.fatG,
        waterMl: body.waterMl,
      },
    });

    return success(user);
  });

  app.post('/complete-onboarding', async (request) => {
    const { userId } = getAuthUser(request);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    // Calculate nutrition goals from profile
    if (user.weightKg && user.heightCm && user.age && user.gender) {
      const bmr = calculateBMR(user.weightKg, user.heightCm, user.age, user.gender as any);
      const tdee = calculateTDEE(bmr, user.workoutFrequency || 'moderate');
      const goalCalories = calculateGoalCalories(tdee, user.goal || 'maintain', user.goalSpeed || 'moderate');
      const macros = calculateMacroSplit(goalCalories, user.goal || 'maintain');

      await prisma.user.update({
        where: { id: userId },
        data: {
          onboardingComplete: true,
          dailyCalories: goalCalories,
          proteinG: macros.proteinG,
          carbsG: macros.carbsG,
          fatG: macros.fatG,
        },
      });
    } else {
      await prisma.user.update({
        where: { id: userId },
        data: { onboardingComplete: true },
      });
    }

    const updated = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return success(updated);
  });
}
