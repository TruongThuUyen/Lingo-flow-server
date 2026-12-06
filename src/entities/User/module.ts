import { v7 as uuidv7 } from 'uuid';
import { z } from 'zod';

import {
  getISOString,
  type ISOString,
  ISOStringSchema,
} from '#src/common/utils/date.utils.ts';

import type {
  UserEntity,
  UserInput,
  UserLearningPathInput,
  UserLearningPathOutput,
  UserLearningProfileEntity,
  UserLearningProfileInput,
  UserLoginInput,
  UserUpdate,
} from './types.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

/** @ValueFactoryFunction */
const UserDefaults = () => ({
  id: genId(),
  name: '--',
  email: '--@example.com',
  password: '',
  created: getISOString(),
});

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const UserIdSchema = z.uuidv7('Not a valid uuid7 id');

const UserInputSchema = z.object({
  name: z.string().min(1, 'Name cannot be empty'),
  email: z.email('Not a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
}) satisfies z.ZodType<UserInput>;

const UserLoginSchema = z.object({
  email: z.email('Not a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
}) satisfies z.ZodType<UserLoginInput>;

const UserUpdateSchema = UserInputSchema.omit({ password: true })
  .partial()
  .extend({ id: UserIdSchema }) satisfies z.ZodType<UserUpdate>;

const UserSchema = UserInputSchema.extend({
  id: UserIdSchema,
  created: ISOStringSchema,
}) satisfies z.ZodType<UserEntity>;

// const UserLearningProfileSchema = z.object({
//   userId: UserIdSchema,
//   learningGoal: z.enum(['work', 'conversation', 'writing', 'exam']),
//   englishLevel: z.enum(['beginner', 'intermediate', 'advanced']),
//   assessedLevel: z.enum(['beginner', 'intermediate', 'advanced']).nullable(),
//   dailyGoalMinutes: z.union([
//     z.literal(5),
//     z.literal(10),
//     z.literal(15),
//     z.literal(20),
//   ]),
//   onboardingCompletedAt: ISOStringSchema.nullable(),
// }) satisfies z.ZodType<UserLearningProfileInput>;

// export const UserLearningProfileUpdateSchema = UserLearningProfileSchema.omit({
//   userId: true,
// }).partial();

/**
 * Payload of `POST /api/users/learning-profiles`.
 *
 * Only these 4 fields are sent on onboarding; `assessedLevel` and
 * `onboardingCompletedAt` are not part of the request, so validating with the
 * full profile schema rejects valid payloads.
 */
// const UserLearningPathSchema = UserLearningProfileSchema.pick({
//   userId: true,
//   learningGoal: true,
//   englishLevel: true,
//   dailyGoalMinutes: true,
// });

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //

/**
 * Factory-function.
 *
 * Create a `UserEntity` from a partial or `undefined`
 */
function create(user?: Partial<UserEntity>): UserEntity {
  return { ...UserDefaults(), ...user };
}

// function createLearningProfile(
//   profile: UserLearningProfileInput,
// ): Omit<UserLearningProfileEntity, 'id'> {
//   return {
//     ...profile,
//     createdAt: getISOString(),
//     updatedAt: getISOString(),
//   };
// }

// function createLearningPath(
//   profile: UserLearningPathInput,
// ): UserLearningPathOutput {
//   return {
//     id: genId(),
//     ...profile,
//     createdAt: getISOString(),
//     updatedAt: getISOString(),
//   };
// }
/**
 * Factory-function.
 *
 * Create a `UserEntity` from individual properties
 */
function of(name: string, email?: string, created?: ISOString): UserEntity {
  const retVal = UserDefaults();
  if (name) retVal.name = name;
  if (email) retVal.email = email;
  if (created) retVal.created = created;
  return retVal;
}

/**
 * Generate a uuid7 id.
 */
function genId(): string {
  return uuidv7();
}

/**
 * Check if a valid user object
 */
function isUser(val: unknown): val is UserEntity {
  return UserSchema.safeParse(val).success;
}

/**
 * Check if a valid end users input fields are valid.
 */
function isUserInput(val: unknown): val is UserInput {
  return UserInputSchema.safeParse(val).success;
}

/**
 * Test if an id is a valid user id.
 */
function isUserId(val: unknown): val is string {
  return UserIdSchema.safeParse(val).success;
}

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default {
  of,
  create,
  // createLearningProfile,
  // createLearningPath,
  genId,
  is: {
    id: isUserId,
    user: isUser,
    input: isUserInput,
  },
  Schemas: {
    Main: UserSchema,
    Update: UserUpdateSchema,
    Register: UserInputSchema,
    Login: UserLoginSchema,
    Id: UserIdSchema,
    // LearningProfile: UserLearningProfileSchema,
    // LearningPath: UserLearningPathSchema,
    // UpdateUserLearningProfile: UserLearningProfileSchema.partial(),
  },
} as const;
