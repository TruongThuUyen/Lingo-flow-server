import { Router } from 'express';
import validate from 'express-zod-safe';

import HttpStatusCodes from '#src/common/constants/HttpStatusCodes.ts';
import Paths from '#src/common/constants/Paths/index.ts';
import Test, { type Question } from '#src/entities/Assessments/index.ts';
import TestDefinitionService from '#src/services/TestDefinitionService.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

// Shorthand for the path strings
const P = {
  GET: Paths.TestDefinitions.Get.PATH,
  GET_ONE: Paths.TestDefinitions.GetOne.PATH,
  GET_BY_LEARNING_PATH_ID: Paths.TestDefinitions.GetByLearningPathId.PATH,
  ADD: Paths.TestDefinitions.Add.PATH,
  UPDATE: Paths.TestDefinitions.Update.PATH,
  DELETE: Paths.TestDefinitions.Delete.PATH,
} as const;

// Middlware `validators`
const V = {
  list: validate({ query: Test.Schemas.DefinitionFilter }),
  getOne: validate({ params: { id: Test.Schemas.Id } }),
  getByLearningPathId: validate({
    params: { learningPathId: Test.Schemas.Id },
  }),
  add: validate({ body: Test.Schemas.DefinitionInput }),
  update: validate({ body: Test.Schemas.DefinitionUpdate }),
  delete: validate({ params: { id: Test.Schemas.Id } }),
} as const;

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const router = Router();

// Get all tests
router.get(P.GET, V.list, async (req, res) => {
  const { learningPathId } = req.query;
  const tests = await TestDefinitionService.getAll(learningPathId);
  res.status(HttpStatusCodes.OK).json({ tests });
});

// Get test definition by id
router.get(P.GET_ONE, V.getOne, async (req, res) => {
  const { id } = req.params;
  const test = await TestDefinitionService.getTestDefinitionById(id);
  res.status(HttpStatusCodes.OK).json({ test });
});

// Get test definition by learning path id
router.get(
  P.GET_BY_LEARNING_PATH_ID,
  V.getByLearningPathId,
  async (req, res) => {
    const { learningPathId } = req.params;
    const test =
      await TestDefinitionService.getTestDefinitionByLearningPathId(
        learningPathId,
      );

    if (!test) return {};

    const newTestDefinition = {
      ...test,
      questions: test.questions.map((question) => {
        const { correctAnswer, ...rest } = question;
        return rest;
      }),
    };

    res.status(HttpStatusCodes.OK).json({ newTestDefinition });
  },
);

// Add one test
router.post(P.ADD, V.add, async (req, res) => {
  const created = await TestDefinitionService.addTestDefinition(req.body);
  res.status(HttpStatusCodes.CREATED).json({ test: created });
});

// Update one test
router.patch(P.UPDATE, V.update, async (req, res) => {
  const updated = await TestDefinitionService.updateTestDefinition(req.body);
  res.status(HttpStatusCodes.OK).json({ test: updated });
});

// Delete one test
router.delete(P.DELETE, V.delete, async (req, res) => {
  const { id } = req.params;
  await TestDefinitionService.deleteTestDefiniton(id);
  res.status(HttpStatusCodes.OK).end();
});

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default router;
