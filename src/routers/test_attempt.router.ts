import { Router } from 'express';
import validate from 'express-zod-safe';

import HttpStatusCodes from '#src/common/constants/HttpStatusCodes.ts';
import Paths from '#src/common/constants/Paths/index.ts';
import Test from '#src/entities/Assessments/index.ts';
import TestAttemptService from '#src/services/TestAttemptService.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

// Shorthand for the path strings
const P = {
  GET: Paths.TestAttempts.Get.PATH,
  GET_ONE: Paths.TestAttempts.GetOne.PATH,
  ADD: Paths.TestAttempts.Add.PATH,
  UPDATE: Paths.TestAttempts.Update.PATH,
  DELETE: Paths.TestAttempts.Delete.PATH,
} as const;

// Middlware `validators`
const V = {
  list: validate({ query: Test.Schemas.AttemptFilter }),
  getOne: validate({ params: { id: Test.Schemas.Id } }),
  add: validate({ body: Test.Schemas.AttemptInput }),
  update: validate({ body: Test.Schemas.AttemptUpdate }),
  delete: validate({ params: { id: Test.Schemas.Id } }),
} as const;

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const router = Router();

// Get all attempts
router.get(P.GET, V.list, async (req, res) => {
  const { userId, testDefinitionId } = req.query;
  const attempts = await TestAttemptService.getAll({
    userId,
    testDefinitionId,
  });
  res.status(HttpStatusCodes.OK).json({ attempts });
});

// Get one attempt
router.get(P.GET_ONE, V.getOne, async (req, res) => {
  const { id } = req.params;
  const attempt = await TestAttemptService.getOne(id);
  res.status(HttpStatusCodes.OK).json({ attempt });
});

// Submit an attempt
router.post(P.ADD, V.add, async (req, res) => {
  const created = await TestAttemptService.addOne(req.body);
  res.status(HttpStatusCodes.CREATED).json({ attempt: created });
});

// Update one attempt
router.patch(P.UPDATE, V.update, async (req, res) => {
  const updated = await TestAttemptService.updateOne(req.body);
  res.status(HttpStatusCodes.OK).json({ attempt: updated });
});

// Delete one attempt
router.delete(P.DELETE, V.delete, async (req, res) => {
  const { id } = req.params;
  await TestAttemptService.deleteOne(id);
  res.status(HttpStatusCodes.OK).end();
});

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default router;
