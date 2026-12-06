import { v7 as uuidv7 } from 'uuid';
import { z } from 'zod';

import {
  getISOString,
  type ISOString,
  ISOStringSchema,
} from '#src/common/utils/date.utils.ts';

import type {
  UserLearningPathInput,
  UserLearningPathOutput,
  UserLearningProfileEntity,
  UserLearningProfileInput,
} from './types.ts';

const UserIdSchema = z.uuidv7('Not a valid uuid7 id');

const UserLearningProfileSchema = z.object({
  userId: UserIdSchema,
  learningGoal: z.enum(['work', 'conversation', 'writing', 'exam']),
  englishLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  assessedLevel: z.enum(['beginner', 'intermediate', 'advanced']).nullable(),
  dailyGoalMinutes: z.union([
    z.literal(5),
    z.literal(10),
    z.literal(15),
    z.literal(20),
  ]),
  onboardingCompletedAt: ISOStringSchema.nullable(),
}) satisfies z.ZodType<UserLearningProfileInput>;

export const UserLearningProfileUpdateSchema = UserLearningProfileSchema.omit({
  userId: true,
}).partial();

const UserLearningPathSchema = UserLearningProfileSchema.pick({
  userId: true,
  learningGoal: true,
  englishLevel: true,
  dailyGoalMinutes: true,
});

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //
function createLearningProfile(
  profile: UserLearningProfileInput,
): Omit<UserLearningProfileEntity, 'id'> {
  return {
    ...profile,
    createdAt: getISOString(),
    updatedAt: getISOString(),
  };
}

function createLearningPath(
  profile: UserLearningPathInput,
): UserLearningPathOutput {
  return {
    id: genId(),
    ...profile,
    createdAt: getISOString(),
    updatedAt: getISOString(),
  };
}

function genId(): string {
  return uuidv7();
}

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default {
  createLearningProfile,
  createLearningPath,
  genId,
  Schemas: {
    Id: UserIdSchema,
    LearningProfile: UserLearningProfileSchema,
    LearningPath: UserLearningPathSchema,
    UpdateUserLearningProfile: UserLearningProfileSchema.partial(),
  },
} as const;
