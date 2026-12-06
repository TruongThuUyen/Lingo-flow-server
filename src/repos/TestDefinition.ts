import { TestDefinitionSchema } from '#src/entities/test_definition.entity.ts';

import { AppDataSource } from '../app-data-source.ts';

const TestDefinitionRepo = AppDataSource.getRepository(TestDefinitionSchema);

export default TestDefinitionRepo;
