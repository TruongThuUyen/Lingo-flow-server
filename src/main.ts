import logger from 'jet-logger';

import { AppDataSource } from './app-data-source.ts';
import { Env } from './common/constants/env.constants.ts';
import server from './server.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

const SERVER_START_MESSAGE = `Express server started on port: ${Env.PORT}`;

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

// Connect before serving; every route reads through the data source.
await AppDataSource.initialize();

// Start the server
server.listen(Env.PORT, (err) => {
  if (!!err) {
    logger.err(err.message);
  } else {
    logger.info(SERVER_START_MESSAGE);
  }
});
