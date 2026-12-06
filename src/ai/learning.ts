import { RouteError } from '#src/common/classes/route-errors.ts';
import HttpStatusCodes from '#src/common/constants/HttpStatusCodes.ts';
import Test from '#src/entities/Assessments/index.ts';
import type {
  TestDefinitionInput,
  TestType,
} from '#src/entities/Assessments/types.ts';
import type { UserLearningPathOutput } from '#src/entities/User/types.ts';

import openai from './deepseek.ts';
import { buildTestExamPrompt } from './promt/learningPath.prompt.ts';
import { LINGO_SYSTEM_PROMPT } from './promt/template.prompt.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

const LearningAiErrors = {
  EMPTY_RESPONSE: 'The model returned an empty response',
  INVALID_JSON: 'The model response is not valid JSON',
  INVALID_SHAPE: 'The model response does not match the test schema',
} as const;

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //

export async function generateTestExam(
  learningPath: UserLearningPathOutput,
  testType: TestType,
): Promise<string> {
  try {
    const completion = await openai.chat.completions.create({
      model: 'deepseek-flash',
      messages: [
        {
          role: 'system',
          content: LINGO_SYSTEM_PROMPT,
        },
        { role: 'user', content: buildTestExamPrompt(learningPath, testType) },
      ],
      temperature: 0.3,
    });

    const content = completion.choices[0]?.message.content?.trim();
    if (!content) {
      throw new RouteError(
        HttpStatusCodes.BAD_GATEWAY,
        LearningAiErrors.EMPTY_RESPONSE,
      );
    }

    return content;
  } catch (error: unknown) {
    console.error('error:: ', error);
    throw error;
  }
}

/**
 * Turn the raw model output into a `TestDefinitionInput` ready for the DB:
 *
 * 1. strip the ```json fences the model adds even when told not to
 * 2. `JSON.parse` it
 * 3. overwrite `learningPathId` / `testType` with the trusted values
 * 4. validate the whole payload (including every question) with zod
 *
 * Anything wrong with the model output becomes a 502, never a bad row.
 */
export function parseTestExam(
  raw: string,
  expected: Pick<TestDefinitionInput, 'learningPathId' | 'testType'>,
): TestDefinitionInput {
  let parsed: unknown;

  try {
    parsed = JSON.parse(stripCodeFences(raw));
  } catch {
    throw new RouteError(
      HttpStatusCodes.BAD_GATEWAY,
      LearningAiErrors.INVALID_JSON,
    );
  }

  const candidate = typeof parsed === 'object' && parsed !== null ? parsed : {};
  const result = Test.Schemas.DefinitionInput.safeParse({
    ...candidate,
    learningPathId: expected.learningPathId,
    testType: expected.testType,
  });

  if (!result.success) {
    throw new RouteError(
      HttpStatusCodes.BAD_GATEWAY,
      LearningAiErrors.INVALID_SHAPE,
      result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    );
  }

  return result.data;
}

// ========================================================================= //
//                                  HELPERS                                  //
// ========================================================================= //

/** Models often wrap the JSON in a markdown code fence despite the prompt. */
function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);

  return fenced?.[1] ?? trimmed;
}
