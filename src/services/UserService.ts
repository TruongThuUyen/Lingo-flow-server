import { compare, hash } from 'bcryptjs';

import { NotFoundError, RouteError } from '#src/common/classes/route-errors.ts';
import HttpStatusCodes from '#src/common/constants/HttpStatusCodes.ts';
import User, {
  type UserEntity,
  type UserInput,
  type UserResponse,
} from '#src/entities/User/index.ts';
import type {
  UserLoginInput,
  UserProfileResponse,
} from '#src/entities/User/types.ts';
import UserLearningProfileRepo from '#src/repos/UserLearningProfile.ts';
import UserRepo from '#src/repos/UserRepo.ts';
import AuthService from '#src/services/AuthService.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

const UserServiceErrors = {
  USER_NOT_FOUND: 'User not found',
  INVALID_CREDENTIALS: 'Invalid email or password',
} as const;

const SALT_ROUNDS = 10;

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //

/**
 * Drop the password hash so it never reaches a client.
 */
function toResponse({ password, ...user }: UserEntity): UserResponse {
  return user;
}

function getAll(): Promise<UserEntity[]> {
  return UserRepo.find();
}

function getUserById(id: string): Promise<UserEntity | null> {
  return UserRepo.findOneBy({ id });
}

async function register(input: UserInput): Promise<UserResponse> {
  const user = User.create({
    ...input,
    password: await hash(input.password, SALT_ROUNDS),
  });
  await UserRepo.save(user);
  return toResponse(user);
}

async function updateProfile(user: Partial<UserEntity>): Promise<void> {
  const { id, ...rest } = user;
  const existingUser = await UserRepo.findOneBy({ id: user.id });

  if (!existingUser) {
    throw new NotFoundError(UserServiceErrors.USER_NOT_FOUND);
  }

  if (Object.keys(rest).length === 0) {
    return;
  }

  await UserRepo.update({ id }, rest);
}

async function login(
  input: UserLoginInput,
): Promise<{ user: UserResponse; token: string }> {
  const user = await UserRepo.findOne({
    where: { email: input.email },
    select: { id: true, name: true, email: true, password: true },
  });

  if (!user) {
    throw new RouteError(
      HttpStatusCodes.UNAUTHORIZED,
      UserServiceErrors.INVALID_CREDENTIALS,
    );
  }

  const isMatch = await compare(input.password, user.password);
  if (!isMatch) {
    throw new RouteError(
      HttpStatusCodes.UNAUTHORIZED,
      UserServiceErrors.INVALID_CREDENTIALS,
    );
  }

  return { user: toResponse(user), token: AuthService.signToken(user) };
}

async function deleteOne(id: string): Promise<void> {
  const persists = await UserRepo.findOneBy({ id });
  if (!persists) throw new NotFoundError(UserServiceErrors.USER_NOT_FOUND);
  await UserRepo.delete(id);
}

async function getProfileByUserId(id: string): Promise<UserProfileResponse> {
  const user = await UserRepo.findOneBy({ id });

  if (!user) {
    throw new NotFoundError(UserServiceErrors.USER_NOT_FOUND);
  }

  const profile = await UserLearningProfileRepo.findOneBy({ userId: id });
  return {
    ...toResponse(user),
    learningProfile: profile
      ? {
          id: profile.id,
          userId: profile.userId,
          learningGoal: profile.learningGoal,
          englishLevel: profile.englishLevel,
          assessedLevel: profile.assessedLevel,
          dailyGoalMinutes: profile.dailyGoalMinutes,
          onboardingCompletedAt: profile.onboardingCompletedAt,
          createdAt: profile.createdAt,
          updatedAt: profile.updatedAt,
        }
      : null,
  };
}

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default {
  Errors: UserServiceErrors,
  getAll,
  getUserById,
  register,
  updateProfile,
  login,
  deleteOne,
  getProfileByUserId,
} as const;
