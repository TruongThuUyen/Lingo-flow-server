## About

This project was created with [express-generator-typescript](https://github.com/seanpmaxwell/express-generator-typescript). It requires Node.js 22.18+ (22.x), 24.x, or 26+.

The original template follows the [TypeScript best practices](https://github.com/seanpmaxwell/Typescript-Best-Practices).

<p align="center">· · ·</p>

## Available Scripts

### `npm run dev`

Run the server in development at http://localhost:3000. The server restarts when you change server code, and the browser refreshes when you change server code or anything in `src/public` or `src/views`.

> **Note:** Node runs your `.ts` files directly with Node's built-in [type stripping](https://nodejs.org/api/typescript.html), which doesn't check for TypeScript errors. Run `npm run typecheck` to check for them, and let your editor catch most of them as you work.

### `npm test`

Run the tests with Node's built-in [test runner](https://nodejs.org/api/test.html). Pass a file to run only that file (`npm test -- tests/users.test.ts`), or `--test-name-pattern` to run only matching tests (`npm test -- --test-name-pattern="UserRouter"`).

### `npm run lint`

Check the code with ESLint.

### `npm run format`

Format `src/` and `tests/` with Prettier.

### `npm start`

Run the server in production mode. There's no build step: like `npm run dev`, this runs the `.ts` files in `src/` directly, so run `npm run typecheck` and `npm run lint` before you deploy.

### `npm run typecheck`

Check for TypeScript errors.

### `npm run install:clean`

Delete `node_modules/` and `package-lock.json`, then reinstall all dependencies.

<p align="center">· · ·</p>

## TypeORM

The database layer is configured for postgres in [src/app-data-source.ts](./src/app-data-source.ts) and reads its
settings from the `DB_*` variables in `config/.env.*` (`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`,
`DB_DATABASE`, `DB_LOGGING`, `DB_SYNCHRONIZE`). If a variable is missing, the defaults are `localhost`, `5432`,
`postgres`, `postgres`, `lingo-flow`, `false`, `false`.

`synchronize` is only honored outside production; production schema changes always go through migrations.

### Schema-first entities

Entities are declared with `EntitySchema` instead of decorators (`npm run db:entity:create` still emits
decorator code, which Node cannot run) and must be registered in [src/entities/index.ts](./src/entities/index.ts):

```ts
export const PostSchema = new EntitySchema<Post>({
  name: 'Post',
  tableName: 'posts',
  columns: { id: { type: 'uuid', primary: true } },
});
```

Migrations live in `src/migrations/` and subscribers in `src/subscribers/`; both are picked up automatically.

### Database scripts

All `db:*` scripts run against `config/.env.development`. For production, call the CLI with the production env
file instead, e.g.
`node --env-file=config/.env.production ./node_modules/typeorm/cli.js migration:run -d src/app-data-source.ts`.

Start from [config/.env.example](./config/.env.example) when setting up a new environment:
`copy config\.env.example config\.env.development`.

| Script                                              | Description                                             |
| --------------------------------------------------- | ------------------------------------------------------- |
| `npm run db:entity:create -- path/Entity`           | Generate a new entity                                   |
| `npm run db:subscriber:create -- path/Sub`          | Generate a new subscriber                               |
| `npm run db:migration:create -- src/migrations/X`   | Create an empty migration                               |
| `npm run db:migration:generate -- src/migrations/X` | Generate a migration by diffing entities against the DB |
| `npm run db:migration:run`                          | Run all pending migrations                              |
| `npm run db:migration:revert`                       | Revert the last executed migration                      |
| `npm run db:migration:show`                         | Show migrations and whether they ran                    |
| `npm run db:schema:sync`                            | Synchronize the schema with entities                    |
| `npm run db:schema:log`                             | Log the SQL `schema:sync` would run                     |
| `npm run db:schema:drop`                            | Drop the whole database schema                          |
| `npm run db:query -- "SELECT * FROM users"`         | Run a raw SQL query                                     |
| `npm run db:cache:clear`                            | Clear the query result cache                            |
| `npm run db:version`                                | Print the installed TypeORM version                     |

`npm run typeorm -- <command> [options]` runs any other CLI command directly.

> **Note:** `migration:create` and `migration:generate` take the migration **file path**, resolved from the project
> root — always include the directory (`-- src/migrations/AddUsers`), otherwise the file is written into the project
> root. TypeORM generates `import { MigrationInterface, QueryRunner } from "typeorm"`, which `verbatimModuleSyntax`
> and Node's type stripping reject (types must use `import type`), so change that first line to
> `import type { MigrationInterface, QueryRunner } from 'typeorm';` before running the migration.

<p align="center">· · ·</p>

## Tech Stack

- **Language**: [TypeScript](https://www.typescriptlang.org/) (strict mode, ES modules)
- **Web server framework**: [Express](https://expressjs.com/en/) (v5)
- **Security headers**: [helmet](https://helmet.js.org/) (production only)
- **Logging**
  - **Request logging**: [morgan](https://github.com/expressjs/morgan) (development only)
  - **General logging**: [jet-logger](https://github.com/seanpmaxwell/jet-logger)
- **Database**: [TypeORM](https://typeorm.io) (postgres, `EntitySchema` + migrations)
- **Validation**: [zod](https://github.com/colinhacks/zod)
  - **Middleware Validation**: [express-zod-safe](https://github.com/AngaBlue/express-zod-safe)
- **Environment variables**: Node's built-in [`--env-file`](https://nodejs.org/api/cli.html#--env-fileconfig) loads `config/.env.*`
- **Reloading**: Node's built-in [`--watch`](https://nodejs.org/api/cli.html#--watch) (restarts the server) and [livereload](https://github.com/napcs/node-livereload) + [connect-livereload](https://github.com/intesso/connect-livereload) (refreshes the browser)
- **Testing**: Node's built-in [`node:test`](https://nodejs.org/api/test.html) + [Supertest](https://github.com/ladjs/supertest)
- **Linting**: [ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io/packages/typescript-eslint) and [eslint-plugin-n](https://github.com/eslint-community/eslint-plugin-n)
- **Formatting**: [Prettier](https://prettier.io) with [@trivago/prettier-plugin-sort-imports](https://github.com/trivago/prettier-plugin-sort-imports)
- **Type checking**: `tsc` (`npm run typecheck`). There's no build step.

<p align="center">· · ·</p>

## Additional Notes

- Imports name the `.ts` file (`./server.ts`), because Node runs the source files directly. `#src/*` imports are [subpath imports](https://nodejs.org/api/packages.html#subpath-imports) set up in `package.json` that point at `src/*`.
- `config/.env.production` is in `.gitignore` so production secrets don't get committed. Keep it out of version control and supply its values through your deployment tooling.
- The database is a JSON file meant only for the demo: `src/repos/common/database.json`. It's created automatically if missing, but it isn't safe for simultaneous writes. Replace `src/repos/MockOrm.ts` with a real database before going to production: [src/app-data-source.ts](./src/app-data-source.ts) is already configured, so a repository only needs `await AppDataSource.initialize()` (once, at startup) and `AppDataSource.getRepository(...)`.
