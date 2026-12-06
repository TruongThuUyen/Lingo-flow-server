/* eslint-disable no-process-env */
import logger from 'jet-logger';
import { z } from 'zod';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

// NOTE: These need to match the names of your ".env" files
export const NodeEnvs = {
  DEVELOPMENT: 'development',
  TEST: 'test',
  PRODUCTION: 'production',
} as const;
export type NodeEnvs = z.infer<typeof NodeEnvsEnum>;

export const Env = {
  NODE_ENV: process.env.NODE_ENV?.toLowerCase(),
  PORT: Number(process.env.PORT),

  // ---- Database
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: Number(process.env.DB_PORT || 5432),
  DB_USERNAME: process.env.DB_USERNAME || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD || 'postgres',
  DB_DATABASE: process.env.DB_DATABASE || 'lingo-flow',
  DB_LOGGING: process.env.DB_LOGGING?.toLowerCase() === 'true',
  DB_SYNCHRONIZE: process.env.DB_SYNCHRONIZE?.toLowerCase() === 'true',

  // ---- Auth
  JWT_SECRET: process.env.JWT_SECRET || 'dev-only-insecure-secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
} as const;

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const NodeEnvsEnum = z.enum(NodeEnvs, 'Not a valid node environment');

const EnvSchema = z.object({
  NODE_ENV: NodeEnvsEnum,
  PORT: z.uint32('Express port must be a positive integer'),

  // ---- Database
  DB_HOST: z.string().min(1, 'Database host cannot be empty'),
  DB_PORT: z.uint32('Database port must be a positive integer'),
  DB_USERNAME: z.string().min(1, 'Database username cannot be empty'),
  DB_PASSWORD: z.string(),
  DB_DATABASE: z.string().min(1, 'Database name cannot be empty'),
  DB_LOGGING: z.boolean(),
  DB_SYNCHRONIZE: z.boolean(),

  // ---- Auth
  JWT_SECRET: z.string().min(1, 'JWT secret cannot be empty'),
  JWT_EXPIRES_IN: z.string().min(1, 'JWT expiry cannot be empty'),
});

// ===================== Validate Environment Variables ==================== //

{
  try {
    EnvSchema.parse(Env);
  } catch (err) {
    logger.err(err);
    throw err;
  }

  // The fallback secret is public knowledge; production must supply a real one.
  if (Env.NODE_ENV === NodeEnvs.PRODUCTION && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set when NODE_ENV is production');
  }
}
