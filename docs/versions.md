# Tested versions

Installed and tested together on 29 December 2026 by WP01. Every exact version is in the `catalog` of
`pnpm-workspace.yaml`. Review them every three months, and apply security updates sooner.

| Part           | Tested                                                         | Proposal   |
| -------------- | -------------------------------------------------------------- | ---------- |
| Runtime        | Node.js 26.15.1, pnpm 12.31.0, Turborepo 2.11.17               | As planned |
| Language       | TypeScript 6.0.3                                               | As planned |
| Website        | Next.js 16.5.3, React 19.3.1, Tailwind CSS 4.3.5               | As planned |
| Languages      | next-intl 4.17.5                                               | As planned |
| API and worker | NestJS 12.7.6 on Fastify, Zod 4.6.7                            | As planned |
| Database       | PostgreSQL 18.6, PostGIS 3.6.4 (`postgis/postgis:18-3.6`)      | 18.7       |
| Database code  | Drizzle ORM 0.45.4, Drizzle Kit 0.31.11, pg 8.23.1             | As planned |
| Cache and jobs | Valkey 9.0.9, BullMQ 6.9.2, ioredis 6.2.0                      | As planned |
| Sign-in        | Better Auth 1.7.32, nestjs-better-auth 2.8.1                   | As planned |
| Test storage   | RustFS 1.1.0                                                   | Not named  |
| Tests          | Vitest 5.1.2, Playwright 1.66.1, axe 4.14.1, Testcontainers 12 | As planned |

No fallback was needed: Drizzle and the Better Auth link to NestJS on Fastify both work.

## Differences and workarounds

- **PostgreSQL 18.6:** the public PostGIS image is one small update behind 18.7.
- **PostGIS 3.6 image:** used because Amazon RDS has 3.6. The proposal had found only a 3.7 image.
- **Map points:** Drizzle Kit 0.31 leaves the coordinate system out of `geometry` columns, and puts
  quotes around `geography`, which breaks the migration. Use `geoPoint` from
  `packages/db/src/geo-point.ts`.
- **Drizzle 1.0** is still a release candidate, so 0.45 stays. Check again at the next review.
- **RustFS** replaces MinIO, which is no longer maintained. It is for tests only; it checks signatures
  and refuses public access as S3 does.
- **Three-day rule:** packages newer than three days are refused, so NestJS, BullMQ, Turborepo and
  typescript-eslint are slightly behind the newest release.
- **Install scripts** of dependencies are all blocked. Nothing here needs one.
- **Known advisory:** `pnpm audit` reports one moderate esbuild issue (GHSA-67mh-4wv8-2f99) through
  Drizzle Kit. It affects esbuild's development web server, which ayurfind does not use.

## What the tests prove

- `packages/server/test/platform.int.test.ts`: a place saved with a map point, distance in metres,
  the map index, sign-up, sign-in and sign-out, one background job, and the API description.
- `packages/server/test/storage.int.test.ts`: a private file in S3-compatible storage.
- `e2e/tests/home.spec.ts`: the English and Hindi page on desktop and a 360-pixel phone, with
  accessibility checks.

Not tested here: Amazon RDS, ElastiCache and S3 themselves (WP04).
