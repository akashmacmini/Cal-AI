import { FastifyInstance } from 'fastify';
import { prisma } from '../config/database.js';
import { authMiddleware, getAuthUser } from '../middleware/auth.js';
import { success } from '../utils/response.js';

const FOOD_DATABASE = [
  { name: 'Chicken Breast', calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6, servingSize: '100g' },
  { name: 'Brown Rice', calories: 216, proteinG: 5, carbsG: 45, fatG: 1.8, servingSize: '1 cup cooked' },
  { name: 'Banana', calories: 105, proteinG: 1.3, carbsG: 27, fatG: 0.4, servingSize: '1 medium' },
  { name: 'Egg', calories: 72, proteinG: 6.3, carbsG: 0.4, fatG: 4.8, servingSize: '1 large' },
  { name: 'Greek Yogurt', calories: 100, proteinG: 17, carbsG: 6, fatG: 0.7, servingSize: '170g' },
  { name: 'Salmon', calories: 208, proteinG: 20, carbsG: 0, fatG: 13, servingSize: '100g' },
  { name: 'Sweet Potato', calories: 103, proteinG: 2.3, carbsG: 24, fatG: 0.1, servingSize: '1 medium' },
  { name: 'Avocado', calories: 234, proteinG: 2.9, carbsG: 12, fatG: 21, servingSize: '1 whole' },
  { name: 'Oatmeal', calories: 154, proteinG: 5.3, carbsG: 27, fatG: 2.6, servingSize: '1 cup cooked' },
  { name: 'Almonds', calories: 164, proteinG: 6, carbsG: 6, fatG: 14, servingSize: '1 oz (28g)' },
];

export async function foodSearchRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  app.get('/search', async (request) => {
    const { q } = request.query as { q: string };
    if (!q) return success([]);

    const results = FOOD_DATABASE.filter((f) =>
      f.name.toLowerCase().includes(q.toLowerCase())
    );

    return success(results);
  });

  app.post('/custom', async (request) => {
    const { userId } = getAuthUser(request);
    const body = request.body as any;

    const food = await prisma.customFood.create({
      data: {
        userId,
        name: body.name,
        calories: body.calories,
        proteinG: body.proteinG || 0,
        carbsG: body.carbsG || 0,
        fatG: body.fatG || 0,
        servingSize: body.servingSize || '1 serving',
      },
    });

    return success(food);
  });

  app.get('/custom', async (request) => {
    const { userId } = getAuthUser(request);
    const foods = await prisma.customFood.findMany({ where: { userId } });
    return success(foods);
  });

  app.get('/barcode/:code', async (request) => {
    const { code } = request.params as { code: string };
    // Mock barcode lookup
    return success({
      name: `Product ${code}`,
      calories: 200,
      proteinG: 10,
      carbsG: 25,
      fatG: 8,
      servingSize: '1 bar',
    });
  });
}
