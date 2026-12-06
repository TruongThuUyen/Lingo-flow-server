import { type RequestHandler, Router } from 'express';
import validate from 'express-zod-safe';

import { generateTestExam, parseTestExam } from '#src/ai/learning.ts';
import HttpStatusCodes from '#src/common/constants/HttpStatusCodes.ts';
import Paths from '#src/common/constants/Paths/index.ts';
import { logToFile } from '#src/common/utils/file-logger.ts';
import type { Question } from '#src/entities/Assessments/types.ts';
import UseLearningProfile from '#src/entities/LearningProfile/index.ts';
import TestDefinitionService from '#src/services/TestDefinitionService.ts';
import UserLearningProfileService from '#src/services/UserLearningProfile.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

// Shorthand for the path strings
const P = {
  GET: Paths.UserLearningProfiles.Get.PATH,
  ADD: Paths.UserLearningProfiles.Add.PATH,
  UPDATE: Paths.UserLearningProfiles.Update.PATH,
  DELETE: Paths.UserLearningProfiles.Delete.PATH,
} as const;

// Middlware `validators`
const V = {
  add: validate({ body: UseLearningProfile.Schemas.LearningPath }),
  update: validate({
    body: UseLearningProfile.Schemas.UpdateUserLearningProfile,
  }),
  delete: validate({ params: { id: UseLearningProfile.Schemas.Id } }),
} as const;

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const userLearningProfileRouter = Router();

// Get one user learning profile by id
userLearningProfileRouter.get(P.GET, (async (req, res) => {
  const { id } = req.params;
  const profile = await UserLearningProfileService.getProfileById(id);

  if (!profile) {
    return res.status(HttpStatusCodes.NOT_FOUND).json({
      error: UserLearningProfileService.Errors.PROFILE_NOT_FOUND,
    });
  }

  return res.status(HttpStatusCodes.OK).json({ profile });
}) satisfies RequestHandler<{ id: string }>);

// Add one user learning profile
userLearningProfileRouter.post(P.ADD, V.add, async (req, res) => {
  const created = await UserLearningProfileService.addLearningPath(req.body);

  const raw = await generateTestExam(created, 'Pre_TEST');
  // Keep the raw model output around for review before it is validated.
  await logToFile('generate-test-exam', raw);

  const testInput = parseTestExam(raw, {
    learningPathId: created.id,
    testType: 'Pre_TEST',
  });
  const savedTestDefinition =
    await TestDefinitionService.addTestDefinition(testInput);
  await logToFile('test-definition-saved', savedTestDefinition);

  res.status(HttpStatusCodes.CREATED).json({ user: created });
});

// Update one user learning profile
userLearningProfileRouter.put(P.UPDATE, V.update, async (req, res) => {
  const user = req.body;
  await UserLearningProfileService.updateProfile(user);
  res.status(HttpStatusCodes.OK).end();
});

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default userLearningProfileRouter;
