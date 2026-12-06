import { EntitySchema } from 'typeorm';

import { ISOStringTransformer } from '#src/common/utils/date.utils.ts';
import type { UserEntity } from '#src/entities/User/types.ts';

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

/**
 * TypeORM schema for the `users` table.
 *
 * Entities are declared with `EntitySchema` instead of decorators because Node
 * runs the `.ts` files directly and its type stripping doesn't support them.
 */

export const UserSchema = new EntitySchema<UserEntity>({
  name: 'User',
  tableName: 'users',

  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },

    name: {
      type: 'varchar',
      length: 255,
      nullable: false,
    },

    email: {
      type: 'varchar',
      length: 255,
      unique: true,
      nullable: false,
    },

    password: {
      type: 'varchar',
      length: 255,
      nullable: false,
      select: false,
    },

    createdAt: {
      type: 'timestamptz',
      createDate: true,
      name: 'created_at',
      default: () => 'now()',
      transformer: ISOStringTransformer,
    },

    updatedAt: {
      type: 'timestamptz',
      updateDate: true,
      name: 'updated_at',
      default: () => 'now()',
      transformer: ISOStringTransformer,
    },
  },
});
