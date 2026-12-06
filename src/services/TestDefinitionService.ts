import { NotFoundError } from '#src/common/classes/route-errors.ts';
import { getISOString } from '#src/common/utils/date.utils.ts';
import Test from '#src/entities/Assessments/index.ts';
import type {
  TestDefinitionEntity,
  TestDefinitionInput,
  TestDefinitionUpdate,
} from '#src/entities/Assessments/index.ts';
import TestDefinitionRepo from '#src/repos/TestDefinition.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

const TestDefinitionServiceErrors = {
  TEST_NOT_FOUND: 'Test not found',
} as const;

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //

function getAll(learningPathId?: string): Promise<TestDefinitionEntity[]> {
  return TestDefinitionRepo.find({
    where: learningPathId ? { learningPathId } : {},
    order: { createdAt: 'DESC' },
  });
}

async function getTestDefinitionById(
  id: string,
): Promise<TestDefinitionEntity> {
  const test = await TestDefinitionRepo.findOneBy({ id });
  if (!test) {
    throw new NotFoundError(TestDefinitionServiceErrors.TEST_NOT_FOUND);
  }
  return test;
}

async function getTestDefinitionByLearningPathId(
  learningPathId: string,
): Promise<TestDefinitionEntity | null> {
  const test = await TestDefinitionRepo.findOneBy({ learningPathId });
  return test;
}

async function addTestDefinition(
  input: TestDefinitionInput,
): Promise<TestDefinitionEntity> {
  const test: TestDefinitionEntity = {
    ...input,
    id: Test.genId(),
    status: input.status ?? 'GENERATED',
    totalQuestions: input.questions.length,
    createdAt: getISOString(),
  };

  return TestDefinitionRepo.save(test);
}

async function updateTestDefinition({
  id,
  ...changes
}: TestDefinitionUpdate): Promise<TestDefinitionEntity> {
  const existing = await getTestDefinitionById(id);

  return TestDefinitionRepo.save({
    ...existing,
    ...changes,
    totalQuestions: changes.questions?.length ?? existing.totalQuestions,
  });
}

async function deleteTestDefiniton(id: string): Promise<void> {
  await getTestDefinitionById(id);
  await TestDefinitionRepo.delete(id);
}

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default {
  Errors: TestDefinitionServiceErrors,
  getAll,
  getTestDefinitionById,
  getTestDefinitionByLearningPathId,
  addTestDefinition,
  updateTestDefinition,
  deleteTestDefiniton,
} as const;
