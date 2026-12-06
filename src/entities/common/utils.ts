// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

/**
 * Runtime values for the enums: `EntitySchema` needs an actual array, so the
 * types are derived from these arrays instead of the other way round.
 */
export const LEARNING_GOALS = [
  'work',
  'conversation',
  'writing',
  'exam',
] as const;

export const ENGLISH_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

// ========================================================================= //
//                                   TYPES                                   //
// ========================================================================= //

export type LearningGoal = (typeof LEARNING_GOALS)[number];

export type EnglishLevel = (typeof ENGLISH_LEVELS)[number];
