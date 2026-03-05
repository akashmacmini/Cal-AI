import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';
import { authRoutes } from './routes/auth.js';
import { userRoutes } from './routes/users.js';
import { foodLogRoutes } from './routes/food-logs.js';
import { nutritionRoutes } from './routes/nutrition.js';
import { exerciseRoutes } from './routes/exercise.js';
import { walletRoutes } from './routes/wallet.js';
import { rewardRoutes } from './routes/rewards.js';
import { stakingRoutes } from './routes/staking.js';
import { referralRoutes } from './routes/referrals.js';
import { challengeRoutes } from './routes/challenges.js';
import { weightRoutes } from './routes/weight.js';
import { foodSearchRoutes } from './routes/foods.js';

export const prisma = new PrismaClient();

const server = Fastify({ logger: true });

async function start() {
  await server.register(cors, { origin: true });

  server.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  await server.register(authRoutes, { prefix: '/api/v1/auth' });
  await server.register(userRoutes, { prefix: '/api/v1/users' });
  await server.register(foodLogRoutes, { prefix: '/api/v1/food-logs' });
  await server.register(foodSearchRoutes, { prefix: '/api/v1/foods' });
  await server.register(nutritionRoutes, { prefix: '/api/v1/nutrition' });
  await server.register(exerciseRoutes, { prefix: '/api/v1/exercise-logs' });
  await server.register(weightRoutes, { prefix: '/api/v1/weight' });
  await server.register(walletRoutes, { prefix: '/api/v1/wallet' });
  await server.register(rewardRoutes, { prefix: '/api/v1/rewards' });
  await server.register(stakingRoutes, { prefix: '/api/v1/staking' });
  await server.register(referralRoutes, { prefix: '/api/v1/referrals' });
  await server.register(challengeRoutes, { prefix: '/api/v1/challenges' });

  const port = parseInt(process.env.API_PORT || '3001', 10);
  await server.listen({ port, host: '0.0.0.0' });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
