# ayurfind

A public directory of Ayurveda doctors, hospitals, clinics and institutions across India.
First release: directory, registration, verification and enquiries. Everything is free.

ayurfind is completely separate from AyurConnect: no shared code, data, accounts or servers.

## Start here

- Work comes in packages: `docs/packages/README.md`. Read only your package file and the files it names.
- Tested versions and known workarounds: `docs/versions.md`. Read it before changing a dependency.

## Commands

| Command            | Does                                                                           |
| ------------------ | ------------------------------------------------------------------------------ |
| `pnpm dev`         | Starts everything locally (copy `.env.example` to `.env` first)                |
| `pnpm check`       | Build, format, lint, types and unit tests                                      |
| `pnpm policy`      | Secrets, module boundaries, AyurConnect name, migrations, dependency audit     |
| `pnpm test:int`    | Tests with a real database, cache and file storage in Docker                   |
| `pnpm e2e`         | Browser tests on a separate copy of the services                               |
| `pnpm format`      | Fixes formatting                                                               |
| `pnpm db:generate` | Creates a migration after a change in `packages/db/src/schema`; add `--name=x` |

Commands print one line per step, and details only for failures.

## Layout

| Folder                               | Holds                                                    |
| ------------------------------------ | -------------------------------------------------------- |
| `apps/web`                           | Next.js site. Calls the API; never opens the database    |
| `apps/api`, `apps/worker`            | Start files only                                         |
| `packages/server/src/modules/<name>` | All server features, used by both the API and the worker |
| `packages/server/src/core`           | Settings, database and cache connections                 |
| `packages/db`                        | Tables, migrations, sample data                          |
| `packages/contracts`                 | Zod input and output rules shared by API and site        |
| `packages/ui`, `packages/i18n`       | Shared components; English and Hindi text                |
| `packages/config`                    | Checked settings and the base TypeScript settings        |
| `infra`, `tools`, `e2e`              | Cloud setup (WP04), scripts, browser tests               |

## Rules

- API paths: public `/v1/public/*`, signed-in `/v1/me/*`, staff `/v1/staff/*`, sign-in `/v1/auth/*`.
- Public answers: list allowed fields in `packages/contracts/src/public` and set that schema with
  `@SerializeOptions`. Never return a database row directly.
- Access: every route needs a session unless it has `@AllowAnonymous()`. From WP09, every route also
  names its permission.
- Input: validate with `@Query({ schema })` or `@Body({ schema })`.
- Records: UUIDv7 IDs made by the database, UTC times, database enums for status. No free-text status.
- Staff changes: save the change, audit event and outbox event in one transaction (from WP06).
- Database changes: add first, switch the code, remove in a later release. Never edit a merged migration.
- Text: no fixed interface text in components. Use `packages/i18n/messages/en.json` and `hi.json`.
- Test data: made-up only. No AyurConnect data, real patients or real listings.
- This repository is public. Never commit secrets, personal details, server addresses or notes on
  security weaknesses, in files, commit messages or pull requests.
- Secrets: never in code. Add new settings to `packages/config/src/index.ts` and `.env.example`.
- Nest constructors: always write `@Inject(Name)`.
- Dependencies: exact versions in the `catalog` of `pnpm-workspace.yaml`, at least three days old.
- The site is Next.js 16, newer than most examples. Check `apps/web/node_modules/next/dist/docs/` when unsure.
- Keep easy to change, because not decided yet: hosting, pilot states, paid ranking, central system.

## Git and finishing

- One branch and one pull request per package. No force push, history rewrite or destructive cleanup.
- Finished means: `pnpm check`, `pnpm test:int` and the package's own test pass, and the package file
  is marked done with at most ten lines of notes.
- After two failed fixes, move from Haiku to Sonnet. After two more, stop and report the cause.
- Stop with a short status note at 150% of the package's written-token budget.
- Never change production from a package. Only the owner starts a production release.
