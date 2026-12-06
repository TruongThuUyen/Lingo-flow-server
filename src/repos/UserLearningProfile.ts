import { UserLearningProfileSchema } from '#src/entities/user_learning_profile.entity.ts';

import { AppDataSource } from '../app-data-source.ts';

const UserLearningProfileRepo = AppDataSource.getRepository(
  UserLearningProfileSchema,
);

export default UserLearningProfileRepo;
