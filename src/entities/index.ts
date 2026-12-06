import { TestAttemptSchema } from '#src/entities/test_attempt.entity.ts';
import { TestDefinitionSchema } from '#src/entities/test_definition.entity.ts';
import { UserSchema } from '#src/entities/user.entity.ts';
import { UserLearningProfileSchema } from '#src/entities/user_learning_profile.entity.ts';

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

/**
 * Every entity TypeORM knows about. Add new schemas here.
 */
export const entities = [
  UserSchema,
  UserLearningProfileSchema,
  TestDefinitionSchema,
  TestAttemptSchema,
];
