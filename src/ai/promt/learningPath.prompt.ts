import type { TestType } from '#src/entities/Assessments/types.ts';
import type { UserLearningPathOutput } from '#src/entities/User/types.ts';

export const buildTestExamPrompt = (
  learningPath: UserLearningPathOutput,
  testType: TestType,
): string => {
  const { id, englishLevel, learningGoal, dailyGoalMinutes } = learningPath;
  const totalQuestions =
    dailyGoalMinutes <= 10 ? 5 : dailyGoalMinutes <= 15 ? 10 : 15;

  const estimatedMinutes = Math.min(20, Math.max(5, dailyGoalMinutes));

  return `Generate an English assessment test based on the learner profile below and return strictly valid JSON.

Learner & Test Context:
- learningPathId: "${id}"
- testType: "${testType}"
- englishLevel: "${englishLevel}"
- learningGoal: "${learningGoal}"
- dailyGoalMinutes: ${dailyGoalMinutes}
- totalQuestions: ${totalQuestions}
- estimatedMinutes: ${estimatedMinutes}

Instructions:
1. Generate exactly ${totalQuestions} questions that can be reasonably completed within ${estimatedMinutes} minutes for a learner with a ${dailyGoalMinutes}-minute daily study pace.
2. Adjust question length and complexity so the whole test fits comfortably inside ${estimatedMinutes} minutes.
3. Align vocabulary, grammar, and scenario difficulty with englishLevel ("${englishLevel}") and learningGoal ("${learningGoal}").
4. Mix question types from: "MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_THE_BLANK", "SHORT_ANSWER".
5. Rules by question type:
  - "MULTIPLE_CHOICE": Include 4 distinct options (id: "A", "B", "C", "D"). Set "correctAnswer" to the matching option "id".
  - "TRUE_FALSE": Include 2 options ({"id": "TRUE", "content": "True"}, {"id": "FALSE", "content": "False"}). Set "correctAnswer" to "TRUE" or "FALSE".
  - "FILL_IN_THE_BLANK" / "SHORT_ANSWER": Omit "options". Set "correctAnswer" as a string or string[].
6. Set "points" as a positive number (e.g., 1 or 2) and "status" as "GENERATED".

Return ONLY a valid JSON object matching this exact schema (no markdown fences, no extra text):
{
  "learningPathId": "${id}",
  "testType": "${testType}",
  "status": "GENERATED",
  "estimatedMinutes": ${estimatedMinutes},
  "questions": [
    {
      "id": "string",
      "type": "MULTIPLE_CHOICE | TRUE_FALSE | FILL_IN_THE_BLANK | SHORT_ANSWER",
      "content": "string",
      "options": [
        {
          "id": "string",
          "content": "string"
        }
      ],
      "correctAnswer": "string | string[]",
      "explanation": "string",
      "points": 1
    }
  ]
}`;
};
