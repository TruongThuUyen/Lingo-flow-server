import { EntitySchema } from 'typeorm';

import { ISOStringTransformer } from '#src/common/utils/date.utils.ts';
import type {
  Question,
  TestDefinitionEntity,
} from '#src/entities/Assessments/types.ts';

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

/**
 * TypeORM schema for the `test_definitions` table.
 *
 * `questions` is embedded JSON: a generated test is always read and written as
 * a whole, so a separate table would only add joins.
 *
 * `learningPathId` has no foreign key yet because there is no `learning_paths`
 * entity in this project.
 */
export const TestDefinitionSchema = new EntitySchema<TestDefinitionEntity>({
  name: 'TestDefinition',
  tableName: 'test_definitions',

  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },

    learningPathId: {
      type: 'uuid',
      nullable: false,
      name: 'learning_path_id',
    },

    questions: {
      type: 'jsonb',
      nullable: false,
      transformer: {
        to: (value: Question[]) => value,
        from: (value: Question[]) => value,
      },
    },

    totalQuestions: {
      type: 'integer',
      nullable: false,
      name: 'total_questions',
    },

    status: {
      type: 'enum',
      enum: ['GENERATED', 'COMPLETED'],
      enumName: 'test_status',
      nullable: false,
      default: 'GENERATED',
    },

    testType: {
      type: 'enum',
      enum: ['Pre_TEST', 'POST_TEST'],
      enumName: 'test_type',
      nullable: false,
      name: 'test_type',
    },

    createdAt: {
      type: 'timestamptz',
      createDate: true,
      name: 'created_at',
      default: () => 'now()',
      transformer: ISOStringTransformer,
    },
  },
});
