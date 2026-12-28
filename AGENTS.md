# Repository instructions

## Layout

An npm workspace with two packages:

- **`packages/router`** is the library, published as `@studiolambda/router`.
- **`packages/docs`** is the documentation site, private, served at [router.λ.studio](https://router.xn--wxa.studio).

`npm run dev` builds the library and starts the site. For one test file, from `packages/router`:
`npx vitest run src/router/matcher.test.ts`.

## Documentation site

- It is a static site: Vite with React Server Components, and components from `@studiolambda/design` only.
- When the behavior of the library changes, update its guide in `packages/docs/src/guides` in the same change.
- To add a guide, write `src/guides/<slug>.mdx` with a `title` and a `description`, and add the slug to `src/site.ts`.
- A ` ```tsx App.tsx ` block is a file that the other blocks of the guide can import, and `npm run typecheck` checks
  it against the built library. Mark a block that is not a whole module as ` ```tsx partial `.
- The first page has lit drawings in `figures/`, which run `createRouter` and `createMatcher`, and `recorder/` draws
  what happens over time. `figures/kit/` is Anatomy (MIT): leave it as it came.
- `/demo/` is a page of its own, shown in a frame on the first page, because its Router takes over every navigation
  of its document. `public/_redirects` sends each of its routes to that page, so add the new ones there.
- Cloudflare Pages builds the site from `main`, with `npm run build` and the output in `packages/docs/dist/client`.

## Mandatory skill maintenance

For **every code modification**, update the affected repository skills under
`skills/` in the **same change**, including relevant references and examples.
Read `skills/lambda-router/SKILL.md` before modifying router code. Even when
semantics are unchanged, review and update the relevant skill guidance or
examples to reflect the modification; do not silently skip skill maintenance.

Keep implementation, source doc comments, README, and skill examples in sync.
Document public API inputs, results, failure behavior, and useful caller-side
examples. Verify examples against current exports and signatures. Distinguish
mandatory guards from optional prefetch and render-time middleware. UI guards
never replace authentication and authorization on server requests.

## Validation

Run `npm run format:check`, `npm run lint`, `npm test`, `npm run build`, and then
`npm run typecheck`, which checks the site and every example of the guides.
Typecheck production sources and changed executable examples with a config that
actually includes them. `tsc --noEmit` in `packages/router` checks zero files; it is
not evidence of type safety. Report existing project-reference/setup errors separately from
errors in changed sources. Confirm docs-only TypeScript changes preserve the
parsed program (excluding comments). Before committing, inspect the full diff
and run the git-workflow sensitive-file checker for every staged file.

## Releases

A push to `main` runs every check, and then `.github/workflows/ci.yml` publishes the library when a commit since the
last tag calls for it. Only commits that touch `packages/router` count, and only `feat`, `fix`, `perf`, `refactor`,
`revert` or a breaking change. `cliff.toml` holds these rules. The site never releases.

npm trusts the workflow through OIDC, so there is no token. It matches the repository and the file name, so renaming
`ci.yml` breaks publishing until it is set again on npm. The job publishes before it pushes the tag: when npm refuses,
nothing has changed and it can run again.
