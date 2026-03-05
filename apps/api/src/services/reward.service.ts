import { prisma } from '../config/database.js';
import { REWARD_AMOUNTS, DAILY_REWARD_CAP } from '@calai/constants';
import { getStreakMultiplier } from '@calai/utils';

interface RewardResult {
  totalReward: number;
  breakdown: { type: string; amount: number }[];
  newStreak: number;
}

export async function calculateAndDistributeReward(
  userId: string,
  foodLogId: string,
  inputMethod: string,
  userConfirmed: boolean
): Promise<RewardResult> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Check daily cap
  const todayRewardedLogs = await prisma.rewardTransaction.count({
    where: {
      userId,
      type: 'MEAL_LOG',
      createdAt: { gte: today, lt: tomorrow },
    },
  });

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const streak = await prisma.streak.findUnique({ where: { userId } });
  const currentStreak = streak?.currentStreak || 0;
  const isPremium = user.subscriptionTier === 'PREMIUM';
  const multiplier = getStreakMultiplier(currentStreak, isPremium);

  const breakdown: { type: string; amount: number }[] = [];
  let totalReward = 0;

  // Base meal log reward (if under daily cap)
  if (todayRewardedLogs < DAILY_REWARD_CAP) {
    const baseReward = inputMethod === 'photo'
      ? REWARD_AMOUNTS.MEAL_LOG_PHOTO
      : REWARD_AMOUNTS.MEAL_LOG_OTHER;
    const mealReward = baseReward * multiplier;
    totalReward += mealReward;
    breakdown.push({ type: 'MEAL_LOG', amount: mealReward });

    await prisma.rewardTransaction.create({
      data: {
        userId,
        type: 'MEAL_LOG',
        amount: mealReward,
        multiplier,
        foodLogId,
        status: 'PENDING',
      },
    });
  }

  // Confirmed estimate bonus
  if (userConfirmed) {
    const confirmReward = REWARD_AMOUNTS.CONFIRMED_ESTIMATE * multiplier;
    totalReward += confirmReward;
    breakdown.push({ type: 'CONFIRMED_ESTIMATE', amount: confirmReward });

    await prisma.rewardTransaction.create({
      data: {
        userId,
        type: 'CONFIRMED_ESTIMATE',
        amount: confirmReward,
        multiplier,
        foodLogId,
        status: 'PENDING',
      },
    });
  }

  // Check daily completion (3 distinct meal types)
  const distinctMealTypes = await prisma.foodLog.findMany({
    where: {
      userId,
      createdAt: { gte: today, lt: tomorrow },
    },
    select: { mealType: true },
    distinct: ['mealType'],
  });

  const existingDailyBonus = await prisma.rewardTransaction.findFirst({
    where: {
      userId,
      type: 'DAILY_COMPLETION',
      createdAt: { gte: today, lt: tomorrow },
    },
  });

  if (distinctMealTypes.length >= 3 && !existingDailyBonus) {
    const dailyReward = REWARD_AMOUNTS.DAILY_COMPLETION;
    totalReward += dailyReward;
    breakdown.push({ type: 'DAILY_COMPLETION', amount: dailyReward });

    await prisma.rewardTransaction.create({
      data: {
        userId,
        type: 'DAILY_COMPLETION',
        amount: dailyReward,
        multiplier: 1.0,
        status: 'PENDING',
      },
    });
  }

  // Update streak
  const updatedStreak = await updateStreak(userId);

  return { totalReward, breakdown, newStreak: updatedStreak };
}

async function updateStreak(userId: string): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const streak = await prisma.streak.upsert({
    where: { userId },
    create: {
      userId,
      currentStreak: 1,
      longestStreak: 1,
      lastLogDate: today,
      multiplier: 1.0,
    },
    update: {},
  });

  const lastLog = streak.lastLogDate ? new Date(streak.lastLogDate) : null;
  lastLog?.setHours(0, 0, 0, 0);

  if (lastLog && lastLog.getTime() === today.getTime()) {
    return streak.currentStreak; // Already logged today
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let newStreak: number;
  if (lastLog && lastLog.getTime() === yesterday.getTime()) {
    newStreak = streak.currentStreak + 1;
  } else {
    newStreak = 1;
  }

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const multiplier = getStreakMultiplier(newStreak, user.subscriptionTier === 'PREMIUM');

  await prisma.streak.update({
    where: { userId },
    data: {
      currentStreak: newStreak,
      longestStreak: Math.max(newStreak, streak.longestStreak),
      lastLogDate: today,
      multiplier,
    },
  });

  return newStreak;
}
