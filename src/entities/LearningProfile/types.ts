import type { ISOString } from '#src/common/utils/date.utils.ts';

import type { EnglishLevel, LearningGoal } from '../common/utils.ts';
import type { UserEntity } from '../User/types.ts';

// ========================================================================= //
//                                   TYPES                                   //
// ========================================================================= //

/* User Learning Profile Types */
export interface UserLearningProfileEntity {
  id: string;
  userId: string;
  user?: UserEntity;
  learningGoal: LearningGoal;
  englishLevel: EnglishLevel;
  assessedLevel: EnglishLevel | null;
  dailyGoalMinutes: 5 | 10 | 15 | 20;
  onboardingCompletedAt: string | null;
  createdAt?: ISOString;
  updatedAt?: ISOString;
}

export type UserLearningProfileInput = Omit<
  UserLearningProfileEntity,
  'createdAt' | 'updatedAt' | 'id'
>;

export type UserLearningPathInput = Pick<
  UserLearningProfileEntity,
  'userId' | 'englishLevel' | 'learningGoal' | 'dailyGoalMinutes'
>;

export type UserLearningPathOutput = Pick<
  UserLearningProfileEntity,
  | 'id'
  | 'userId'
  | 'englishLevel'
  | 'learningGoal'
  | 'dailyGoalMinutes'
  | 'createdAt'
  | 'updatedAt'
>;

/* Assessment Types */
export type AssessmentType = 'initial' | 'periodic';

export interface AssessmentEntity {
  id: string;
  userId: string;
  user?: UserEntity;
  type: AssessmentType;
  score: number;
  maxScore: number;
  assessedLevel: EnglishLevel;
  completedAt: ISOString;
}

export type AssessmentInput = Pick<
  AssessmentEntity,
  'userId' | 'type' | 'score' | 'maxScore' | 'assessedLevel'
> & {
  completedAt?: ISOString;
};

export type AssessmentUpdate = Partial<Omit<AssessmentInput, 'userId'>> &
  Pick<AssessmentEntity, 'id'>;
