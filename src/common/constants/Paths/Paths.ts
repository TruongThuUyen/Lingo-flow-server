import { ep, pp } from './helpers.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

const BASE = '/api';
const USERS_BASE = '/users';
const USERS_LEARNING_PROFILES_BASE = '/users/learning-profiles';
const ASSESSMENTS_BASE = '/assessments';
const TEST_DEFINITIONS_BASE = '/test-definitions';
const TEST_ATTEMPTS_BASE = '/test-attempts';
const USERS = BASE + USERS_BASE;
const USERS_LEARNING_PROFILES = BASE + USERS_LEARNING_PROFILES_BASE;
const ASSESSMENTS = BASE + ASSESSMENTS_BASE;
const TEST_DEFINITIONS = BASE + TEST_DEFINITIONS_BASE;
const TEST_ATTEMPTS = BASE + TEST_ATTEMPTS_BASE;

const Paths = {
  PATH: BASE,
  Users: {
    PATH: USERS_BASE,
    Get: ep(USERS, '/all', 'GET'),
    GetProfile: ep(USERS, '/profile/:id', 'GET'),
    Register: ep(USERS, '/register', 'POST'),
    Login: ep(USERS, '/login', 'POST'),
    Update: ep(USERS, '/', 'PATCH'),
    Delete: {
      ...ep(USERS, `/:id`, 'DELETE'),
      format: (id: string) => `${USERS}/${pp(id)}`,
    },
  },
  UserLearningProfiles: {
    PATH: `${USERS_LEARNING_PROFILES_BASE}`,
    Get: ep(USERS_LEARNING_PROFILES, '/', 'GET'),
    Add: ep(USERS_LEARNING_PROFILES, '/', 'POST'),
    Update: ep(USERS_LEARNING_PROFILES, '/update', 'PATCH'),
    Delete: {
      ...ep(USERS_LEARNING_PROFILES, `/delete/:id`, 'DELETE'),
      format: (id: string) => `${USERS_LEARNING_PROFILES}/delete/${pp(id)}`,
    },
  },
  Assessments: {
    PATH: ASSESSMENTS_BASE,
    Add: ep(ASSESSMENTS, '/', 'POST'),
    Update: ep(ASSESSMENTS, '/', 'PATCH'),
    Delete: {
      ...ep(ASSESSMENTS, `/:id`, 'DELETE'),
      format: (id: string) => `${ASSESSMENTS}/${pp(id)}`,
    },
  },
  TestDefinitions: {
    PATH: TEST_DEFINITIONS_BASE,
    Get: ep(TEST_DEFINITIONS, '/all', 'GET'),
    GetOne: {
      ...ep(TEST_DEFINITIONS, '/:id', 'GET'),
      format: (id: string) => `${TEST_DEFINITIONS}/get/${pp(id)}`,
    },
    GetByLearningPathId: {
      ...ep(TEST_DEFINITIONS, '/learning-path/:learningPathId', 'GET'),
      format: (learningPathId: string) =>
        `${TEST_DEFINITIONS}/learning-path/${pp(learningPathId)}`,
    },
    Add: ep(TEST_DEFINITIONS, '/', 'POST'),
    Update: ep(TEST_DEFINITIONS, '/', 'PATCH'),
    Delete: {
      ...ep(TEST_DEFINITIONS, `/:id`, 'DELETE'),
      format: (id: string) => `${TEST_DEFINITIONS}/${pp(id)}`,
    },
  },
  TestAttempts: {
    PATH: TEST_ATTEMPTS_BASE,
    Get: ep(TEST_ATTEMPTS, '/all', 'GET'),
    GetOne: {
      ...ep(TEST_ATTEMPTS, '/:id', 'GET'),
      format: (id: string) => `${TEST_ATTEMPTS}/get/${pp(id)}`,
    },
    Add: ep(TEST_ATTEMPTS, '/', 'POST'),
    Update: ep(TEST_ATTEMPTS, '/', 'PATCH'),
    Delete: {
      ...ep(TEST_ATTEMPTS, `/:id`, 'DELETE'),
      format: (id: string) => `${TEST_ATTEMPTS}/${pp(id)}`,
    },
  },
} as const;

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default Paths;
