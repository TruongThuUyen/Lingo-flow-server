import { EntitySchema } from 'typeorm';

import { ISOStringTransformer } from '#src/common/utils/date.utils.ts';
import type { UserLearningProfileEntity } from '#src/entities/User/types.ts';

import { ENGLISH_LEVELS, LEARNING_GOALS } from './common/utils.ts';

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

/**
 * TypeORM schema for the `users` table.
 *
 * Entities are declared with `EntitySchema` instead of decorators because Node
 * runs the `.ts` files directly and its type stripping doesn't support them.
 */

export const UserLearningProfileSchema =
  new EntitySchema<UserLearningProfileEntity>({
    name: 'UserLearningProfile',
    tableName: 'user_learning_profiles',

    columns: {
      id: {
        type: 'uuid',
        primary: true,
        name: 'id',
      },

      userId: {
        type: 'uuid',
        unique: true,
        name: 'user_id',
      },

      learningGoal: {
        type: 'enum',
        enum: LEARNING_GOALS,
        enumName: 'learning_goal',
        nullable: false,
        name: 'learning_goal',
      },

      englishLevel: {
        type: 'enum',
        enum: ENGLISH_LEVELS,
        enumName: 'english_level',
        nullable: false,
        name: 'english_level',
      },

      assessedLevel: {
        type: 'enum',
        enum: ENGLISH_LEVELS,
        enumName: 'english_level',
        nullable: true,
        name: 'assessed_level',
      },

      dailyGoalMinutes: {
        type: 'smallint',
        nullable: false,
        name: 'daily_goal_minutes',
      },

      onboardingCompletedAt: {
        type: 'timestamptz',
        nullable: true,
        name: 'onboarding_completed_at',
        transformer: ISOStringTransformer,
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

    relations: {
      user: {
        type: 'one-to-one',
        target: 'User',
        joinColumn: { name: 'user_id', referencedColumnName: 'id' },
        onDelete: 'CASCADE',
      },
    },
  });
