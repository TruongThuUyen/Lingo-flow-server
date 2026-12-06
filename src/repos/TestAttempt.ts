import { TestAttemptSchema } from '#src/entities/test_attempt.entity.ts';

import { AppDataSource } from '../app-data-source.ts';

const TestAttemptRepo = AppDataSource.getRepository(TestAttemptSchema);

export default TestAttemptRepo;
