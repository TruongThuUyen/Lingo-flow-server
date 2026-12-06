import { AppDataSource } from '../app-data-source.ts';
import { UserSchema } from '../entities/user.entity.ts';

const userRepository = AppDataSource.getRepository(UserSchema);

export default userRepository;
