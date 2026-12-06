import { Router } from 'express';

import Paths from '#src/common/constants/Paths/index.ts';

import testAttemptRouter from './test_attempt.router.ts';
import testDefinitionRouter from './test_definition.router.ts';
import userRouter from './user.router.ts';
import userLearningProfileRouter from './user_learning_profile.router.ts';

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const apiRouter = Router();

// Add more routers as your app grows (e.g. `postsRouter`)
apiRouter.use(Paths.Users.PATH, userRouter);
apiRouter.use(Paths.UserLearningProfiles.PATH, userLearningProfileRouter);
apiRouter.use(Paths.Tests.PATH, testDefinitionRouter);
apiRouter.use(Paths.TestAttempts.PATH, testAttemptRouter);

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default apiRouter;
