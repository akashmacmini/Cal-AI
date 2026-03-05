import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string().default('dev-secret-change-me'),
  JWT_REFRESH_SECRET: z.string().default('dev-refresh-secret-change-me'),
  PRIVY_APP_ID: z.string().default(''),
  PRIVY_APP_SECRET: z.string().default(''),
  STARKZAP_NETWORK: z.string().default('sepolia'),
  STARKZAP_TREASURY_PRIVATE_KEY: z.string().default(''),
  AVNU_URL: z.string().default(''),
  AVNU_API_KEY: z.string().default(''),
  API_PORT: z.string().default('3001'),
});

export const env = envSchema.parse(process.env);
