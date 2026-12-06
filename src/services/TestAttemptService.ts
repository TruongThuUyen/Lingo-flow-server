import { NotFoundError } from '#src/common/classes/route-errors.ts';
import { getISOString } from '#src/common/utils/date.utils.ts';
import Test from '#src/entities/Assessments/index.ts';
import type {
  TestAttemptEntity,
  TestAttemptInput,
  TestAttemptUpdate,
  UserAnswer,
} from '#src/entities/Assessments/index.ts';
import TestAttemptRepo from '#src/repos/TestAttempt.ts';
import TestDefinitionRepo from '#src/repos/TestDefinition.ts';
import UserRepo from '#src/repos/UserRepo.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

const TestAttemptServiceErrors = {
  ATTEMPT_NOT_FOUND: 'Test attempt not found',
  TEST_NOT_FOUND: 'Test not found',
  USER_NOT_FOUND: 'User not found',
} as const;

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //

type AttemptFilter = {
  userId?: string;
  testDefinitionId?: string;
};

/**
 * Derive the stored totals from the submitted answers, so the client can't
 * hand in a score that contradicts its own answers.
 */
function summarize(answers: UserAnswer[]): {
  score: number;
  correctCount: number;
  incorrectCount: number;
} {
  const correctCount = answers.filter((answer) => answer.isCorrect).length;
  return {
    score: answers.reduce((total, answer) => total + answer.earnedPoints, 0),
    correctCount,
    incorrectCount: answers.length - correctCount,
  };
}

/**
 * List attempts, newest first; optionally only those of one user or one test.
 */
function getAll(filter: AttemptFilter): Promise<TestAttemptEntity[]> {
  const where: AttemptFilter = {};
  if (filter.userId) where.userId = filter.userId;
  if (filter.testDefinitionId) {
    where.testDefinitionId = filter.testDefinitionId;
  }

  return TestAttemptRepo.find({ where, order: { submittedAt: 'DESC' } });
}

async function getOne(id: string): Promise<TestAttemptEntity> {
  const attempt = await TestAttemptRepo.findOneBy({ id });
  if (!attempt) {
    throw new NotFoundError(TestAttemptServiceErrors.ATTEMPT_NOT_FOUND);
  }
  return attempt;
}

async function addOne(input: TestAttemptInput): Promise<TestAttemptEntity> {
  const test = await TestDefinitionRepo.findOneBy({
    id: input.testDefinitionId,
  });
  if (!test) {
    throw new NotFoundError(TestAttemptServiceErrors.TEST_NOT_FOUND);
  }

  const user = await UserRepo.findOneBy({ id: input.userId });
  if (!user) {
    throw new NotFoundError(TestAttemptServiceErrors.USER_NOT_FOUND);
  }

  const attempt: TestAttemptEntity = {
    id: Test.genId(),
    testDefinitionId: input.testDefinitionId,
    userId: input.userId,
    answers: input.answers,
    ...summarize(input.answers),
    submittedAt: input.submittedAt ?? getISOString(),
  };

  return TestAttemptRepo.save(attempt);
}

async function updateOne({
  id,
  ...changes
}: TestAttemptUpdate): Promise<TestAttemptEntity> {
  const existing = await getOne(id);

  return TestAttemptRepo.save({
    ...existing,
    ...changes,
    ...summarize(changes.answers),
  });
}

async function deleteOne(id: string): Promise<void> {
  await getOne(id);
  await TestAttemptRepo.delete(id);
}

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default {
  Errors: TestAttemptServiceErrors,
  getAll,
  getOne,
  addOne,
  updateOne,
  deleteOne,
} as const;
