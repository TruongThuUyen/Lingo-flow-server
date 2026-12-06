import { DataSource } from 'typeorm';

import { Env, NodeEnvs } from '#src/common/constants/env.constants.ts';
import { entities } from '#src/entities/index.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

// Globs are resolved by TypeORM as-is, so build them from this file's location
// (not the process cwd) and use forward slashes, which globs require on Windows.
const srcDir = import.meta.dirname.replaceAll('\\', '/');

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: Env.DB_HOST,
  port: Env.DB_PORT,
  username: Env.DB_USERNAME,
  password: Env.DB_PASSWORD,
  database: Env.DB_DATABASE,
  entities,
  migrations: [`${srcDir}/migrations/*{.ts,.js}`],
  subscribers: [`${srcDir}/subscribers/*{.ts,.js}`],
  logging: Env.DB_LOGGING,
  // Schema changes go through migrations; never let them happen by accident in
  // production.
  synchronize: Env.DB_SYNCHRONIZE && Env.NODE_ENV !== NodeEnvs.PRODUCTION,
});
