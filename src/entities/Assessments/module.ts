import { v7 as uuidv7 } from 'uuid';
import { z } from 'zod';

import { ISOStringSchema } from '#src/common/utils/date.utils.ts';

import type {
  Question,
  TestAttemptInput,
  TestAttemptUpdate,
  TestDefinitionInput,
  TestDefinitionUpdate,
  UserAnswer,
} from './types.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

const QuestionTypeSchema = z.enum([
  'MULTIPLE_CHOICE',
  'TRUE_FALSE',
  'FILL_IN_THE_BLANK',
  'SHORT_ANSWER',
]);

const TestStatusSchema = z.enum(['GENERATED', 'COMPLETED']);

const TestTypeSchema = z.enum(['Pre_TEST', 'POST_TEST']);

// ========================================================================= //
//                                  SCHEMAS                                  //
// ========================================================================= //

const IdSchema = z.uuidv7('Not a valid uuid7 id');

const QuestionOptionSchema = z.object({
  id: z.string().min(1, 'Option id cannot be empty'),
  content: z.string().min(1, 'Option content cannot be empty'),
});

const QuestionSchema = z
  .object({
    id: z.string().min(1, 'Question id cannot be empty'),
    type: QuestionTypeSchema,
    content: z.string().min(1, 'Question content cannot be empty'),
    options: z
      .array(QuestionOptionSchema)
      .min(1, 'Choice questions need options')
      .optional(),
    correctAnswer: z.union([z.string(), z.array(z.string()).min(1)]),
    explanation: z.string().optional(),
    points: z.number().min(0, 'Points cannot be negative'),
  })
  .refine((q) => q.type !== 'MULTIPLE_CHOICE' || !!q.options, {
    message: 'MULTIPLE_CHOICE questions must have options',
    path: ['options'],
  }) satisfies z.ZodType<Question>;

const UserAnswerSchema = z.object({
  questionId: z.string().min(1, 'Answer needs a question id'),
  answer: z.union([z.string(), z.array(z.string())]),
  isCorrect: z.boolean(),
  earnedPoints: z.number().min(0, 'Earned points cannot be negative'),
}) satisfies z.ZodType<UserAnswer>;

const TestDefinitionInputSchema = z.object({
  learningPathId: z.uuid('Not a valid learning path id'),
  questions: z
    .array(QuestionSchema)
    .min(1, 'A test needs at least one question'),
  testType: TestTypeSchema,
  status: TestStatusSchema.optional(),
  estimatedMinutes: z.number(),
}) satisfies z.ZodType<TestDefinitionInput>;

const TestDefinitionUpdateSchema = z.object({
  id: IdSchema,
  learningPathId: z.uuid('Not a valid learning path id').optional(),
  questions: z
    .array(QuestionSchema)
    .min(1, 'A test needs at least one question')
    .optional(),
  testType: TestTypeSchema.optional(),
  status: TestStatusSchema.optional(),
}) satisfies z.ZodType<TestDefinitionUpdate>;

const TestAttemptInputSchema = z.object({
  testDefinitionId: z.uuidv7('Not a valid test id'),
  userId: z.uuidv7('Not a valid user id'),
  answers: z.array(UserAnswerSchema),
  submittedAt: ISOStringSchema.optional(),
}) satisfies z.ZodType<TestAttemptInput>;

const TestAttemptUpdateSchema = z.object({
  id: IdSchema,
  answers: z.array(UserAnswerSchema),
  submittedAt: ISOStringSchema.optional(),
}) satisfies z.ZodType<TestAttemptUpdate>;

/**
 * Query filters for the attempt list; both are optional so a plain
 * `GET /all` still works.
 */
const TestAttemptFilterSchema = z.object({
  userId: z.uuidv7('Not a valid user id').optional(),
  testDefinitionId: z.uuidv7('Not a valid test id').optional(),
});

const TestDefinitionFilterSchema = z.object({
  learningPathId: z.uuid('Not a valid learning path id').optional(),
});

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //

function genId(): string {
  return uuidv7();
}

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default {
  genId,
  Schemas: {
    Id: IdSchema,
    Question: QuestionSchema,
    UserAnswer: UserAnswerSchema,
    DefinitionInput: TestDefinitionInputSchema,
    DefinitionUpdate: TestDefinitionUpdateSchema,
    DefinitionFilter: TestDefinitionFilterSchema,
    AttemptInput: TestAttemptInputSchema,
    AttemptUpdate: TestAttemptUpdateSchema,
    AttemptFilter: TestAttemptFilterSchema,
  },
} as const;
