import { EntitySchema } from 'typeorm';

import { ISOStringTransformer } from '#src/common/utils/date.utils.ts';
import type {
  TestAttemptEntity,
  UserAnswer,
} from '#src/entities/Assessments/types.ts';

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

/**
 * TypeORM schema for the `test_attempts` table.
 *
 * `answers` is embedded JSON: an attempt is graded in the client and stored as
 * one document, so it never needs to be queried per answer.
 */
export const TestAttemptSchema = new EntitySchema<TestAttemptEntity>({
  name: 'TestAttempt',
  tableName: 'test_attempts',

  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },

    testDefinitionId: {
      type: 'uuid',
      nullable: false,
      name: 'test_definition_id',
    },

    userId: {
      type: 'uuid',
      nullable: false,
      name: 'user_id',
    },

    answers: {
      type: 'jsonb',
      nullable: false,
      // `jsonb` has no compile-time shape, so the column is typed by hand.
      transformer: {
        to: (value: UserAnswer[]) => value,
        from: (value: UserAnswer[]) => value,
      },
    },

    score: {
      type: 'float',
      nullable: false,
    },

    correctCount: {
      type: 'integer',
      nullable: false,
      name: 'correct_count',
    },

    incorrectCount: {
      type: 'integer',
      nullable: false,
      name: 'incorrect_count',
    },

    submittedAt: {
      type: 'timestamptz',
      nullable: false,
      name: 'submitted_at',
      transformer: ISOStringTransformer,
    },
  },

  relations: {
    testDefinition: {
      type: 'many-to-one',
      target: 'TestDefinition',
      joinColumn: { name: 'test_definition_id', referencedColumnName: 'id' },
      onDelete: 'CASCADE',
    },

    user: {
      type: 'many-to-one',
      target: 'User',
      joinColumn: { name: 'user_id', referencedColumnName: 'id' },
      onDelete: 'CASCADE',
    },
  },
});
