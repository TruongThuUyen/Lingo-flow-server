import { RouteError } from '#src/common/classes/route-errors.ts';
import HttpStatusCodes from '#src/common/constants/HttpStatusCodes.ts';
import UserLearningProfile from '#src/entities/LearningProfile/index.ts';
import type {
  UserLearningPathInput,
  UserLearningProfileEntity,
  UserLearningProfileInput,
} from '#src/entities/User/types.ts';
import UserLearningProfileRepo from '#src/repos/UserLearningProfile.ts';

const ServiceErrors = {
  USER_NOT_FOUND: 'User not found',
  PROFILE_NOT_FOUND: 'User learning profile not found',
  PROFILE_ALREADY_EXISTS: 'User learning profile already exists',
} as const;

/** Postgres error codes; `23505` = unique violation, `23503` = FK violation. */
const PgErrorCode = {
  UNIQUE_VIOLATION: '23505',
  FOREIGN_KEY_VIOLATION: '23503',
} as const;

function getPgErrorCode(err: unknown): string | undefined {
  const e = err as
    { code?: string; driverError?: { code?: string } } | null | undefined;
  return e?.code ?? e?.driverError?.code;
}

function getProfileById(
  profileId: string,
): Promise<UserLearningProfileEntity | null> {
  return UserLearningProfileRepo.findOneBy({ id: profileId });
}

async function addProfile(
  profile: UserLearningProfileInput,
): Promise<UserLearningProfileEntity> {
  const newProfile = UserLearningProfile.createLearningProfile(profile);
  return await UserLearningProfileRepo.save(newProfile);
}

async function addLearningPath(
  profile: UserLearningPathInput,
): Promise<UserLearningProfileEntity> {
  // One learning profile per user: refuse to create a second one.
  const alreadyExists = await UserLearningProfileRepo.existsBy({
    userId: profile.userId,
  });

  if (alreadyExists) {
    throw new RouteError(
      HttpStatusCodes.CONFLICT,
      ServiceErrors.PROFILE_ALREADY_EXISTS,
    );
  }

  try {
    const newProfile = UserLearningProfile.createLearningPath(profile);
    return await UserLearningProfileRepo.save(newProfile);
  } catch (err) {
    // The check above races with concurrent requests, so let the DB's unique
    // constraint on `user_id` be the final guard.
    const code = getPgErrorCode(err);
    if (code === PgErrorCode.UNIQUE_VIOLATION) {
      throw new RouteError(
        HttpStatusCodes.CONFLICT,
        ServiceErrors.PROFILE_ALREADY_EXISTS,
      );
    }
    if (code === PgErrorCode.FOREIGN_KEY_VIOLATION) {
      throw new RouteError(
        HttpStatusCodes.NOT_FOUND,
        ServiceErrors.USER_NOT_FOUND,
      );
    }
    // throw err;
    throw new RouteError(
      HttpStatusCodes.INTERNAL_SERVER_ERROR,
      'Something went wrong on the server',
    );
  }
}

async function updateProfile(
  profile: Partial<UserLearningProfileEntity>,
): Promise<void> {
  const { id, ...rest } = profile;
  const existingProfile = await UserLearningProfileRepo.findOneBy({ id });

  if (!existingProfile) {
    throw new Error(ServiceErrors.PROFILE_NOT_FOUND);
  }

  if (Object.keys(rest).length === 0) {
    return;
  }

  await UserLearningProfileRepo.update({ id }, rest);
}

export default {
  Errors: ServiceErrors,
  getProfileById,
  addProfile,
  updateProfile,
  addLearningPath,
};
