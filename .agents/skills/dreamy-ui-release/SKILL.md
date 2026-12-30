---
name: dreamy-ui-release
description: >-
  Release and publish a new version of Dreamy UI across the Bun monorepo:
  changelogs, coordinated version bumps, lockfile update, registry manifest sync,
  production builds (including the @dreamy-ui/mcp env gotcha), verification gates,
  npm publishing via Changesets, git tags, GitHub Release check, and Docker/Coolify
  website deployment. Use whenever asked to release, publish, bump versions, write
  release changelogs, or prepare a new Dreamy UI version.
---

# Dreamy UI Release Guide

Follow this checklist in **exact order**. Several steps have repo-specific ordering traps (for example, `bun run components` reads versions from `package.json`, and `bun run build:lib` skips `@dreamy-ui/mcp`).

> **Agent rule:** Do not publish to npm, push to `origin`, or trigger a production deploy without explicit user confirmation. Prepare, verify, and report the checklist state first when asked to "prepare" a release.

---

## Packages & Changelogs at a Glance

Root `package.json` (`dreamy-ui`) stays at `1.0.0` and is **not** bumped. All **6** workspace packages are kept at the same version (matching `3.0.1`, `3.0.0`, `2.1.5`):

| Package | Path | Published to npm? | Has `CHANGELOG.md`? |
|---------|------|-------------------|---------------------|
| `@dreamy-ui/panda-preset` | `packages/panda-preset` | Yes (public) | Yes |
| `@dreamy-ui/react` | `packages/react` | Yes (public) | Yes |
| `@dreamy-ui/cli` | `packages/cli` | Yes (public) | Yes |
| `@dreamy-ui/mcp` | `packages/mcp` | Yes (public) | Yes |
| `@dreamy-ui/registry` | `components` | No (private) | Yes |
| `dreamy-ui-website` | `website` | No (private) | Yes |

- `.changeset/config.json` uses `"fixed": [["@dreamy-ui/**"]]`, `"commit": false`, `"access": "public"`, `"baseBranch": "main"`.
- Note: `changeset version` only bumps `@dreamy-ui/**` — it does **not** bump `website/package.json` (`dreamy-ui-website`), and it does **not** commit.
- There is **no** root `CHANGELOG.md`; each of the 6 directories above has its own `CHANGELOG.md` (and `bunfig.toml` ignores `**/CHANGELOG.md` in formatting).

---

## 1. Pre-flight checks

- Confirm you are on `main` with latest changes pulled and no unintended dirty files (`git status`).
  - Watch out for accidental changes in `.env`, `website/prisma/*.db`, or unrelated WIP files.
- Decide the semver bump (`patch`, `minor`, or `major`) based on commits since the last release tag:
  ```bash
  git describe --tags --abbrev=0
  git log <last-tag>..HEAD --oneline
  ```
- Confirm any **user-facing docs/MDX, stories, unit/type tests** for changes in this release are already up to date.
- For **major/minor** releases, check whether a blog post (`website/app/routes/blog.*`) or announcement banner needs updating.
- Check whether `website/components/ui/` is in sync with `components/` (180 files in `website/components/` are tracked in git; `website/recipes/` and `website/patterns/` are untracked).

---

## 2. Write changelogs

Add a new top section under the `# <package>` heading in **all 6** `CHANGELOG.md` files (matching the repo format):

```markdown
## X.Y.Z

### Patch Changes   <!-- or Minor Changes / Major Changes -->

-   **Short bold title:** Concise summary of what actually changed in this package.
```

- For `packages/mcp/CHANGELOG.md` (or any package with no functional diff), note version alignment:
  `-   Version alignment bump with the \`@dreamy-ui/*\` X.Y.Z release group.`
- For `components/CHANGELOG.md` and `website/CHANGELOG.md`, include the dependency bump block at the end of the section:
  ```markdown
  -   Updated dependencies
      -   @dreamy-ui/panda-preset@X.Y.Z
      -   @dreamy-ui/react@X.Y.Z
  ```
- Base entries strictly on real `git diff` / `git log` changes — do not invent items.

---

## 3. Bump versions & update `bun.lock`

Update `"version"` to `X.Y.Z` in all **6** manifests:

- `packages/panda-preset/package.json`
- `packages/react/package.json`
- `packages/cli/package.json`
- `packages/mcp/package.json`
- `components/package.json`
- `website/package.json`

(Or if pending `.changeset/*.md` files exist, run `bunx changeset version` first, then also bump `website/package.json` and double-check all 6 match `X.Y.Z`.)

Then refresh the lockfile so `bun install --frozen-lockfile` succeeds in CI and Docker:

```bash
bun install
bun install --frozen-lockfile
```

> Verify no `"workspace:*"` specifiers exist in the 4 publishable `packages/*/package.json` files.

---

## 4. Sync the public website registry (AFTER version bump!)

> **Order trap:** `bun run components` reads versions from `components/package.json`, `packages/react/package.json`, and `packages/panda-preset/package.json` and writes them into `website/public/manifest.json` (`version` and `peerRequirements`). Run it **after** Step 3, never before.

```bash
bun run components
```

- Verify `website/public/manifest.json` shows the new `version`, `peerRequirements.@dreamy-ui/react`, and `peerRequirements.@dreamy-ui/panda-preset`.
- `Dockerfile` does **not** run `bun run components`, so all changed files in `website/public/` **must be committed**.
- If any component source in `components/` changed and `components:watch` was not running, have the developer sync `website/components/` (via `bun run components:watch` or `cd website && bun run dreamy add --all --force --yes --skip-install`). Agents must not run `dreamy add` directly during normal component work unless explicitly asked for a release sync.

---

## 5. Production build of all publishable packages

> **Critical `@dreamy-ui/mcp` gotcha:**
> 1. `bun run build:lib` builds **only** `panda-preset`, `react`, and `cli` — it **skips `@dreamy-ui/mcp`**.
> 2. `packages/mcp/tsdown.config.ts` loads `.env.${NODE_ENV || "development"}` and **bakes `DREAMY_UI_BASE_URL` into `packages/mcp/dist/stdio.mjs`**.
>    - `.env.development` → `http://localhost:3000` (BROKEN if published!)
>    - `.env.production` → `https://dreamy-ui.com`
> 3. `packages/mcp/tsdown.config.ts` has `clean: false`, so stale files (such as an old `stdio.js`) can linger in `packages/mcp/dist/`.

Build all 4 publishable packages with `NODE_ENV=production`:

```bash
bunx cross-env NODE_ENV=production bun run build:lib
bunx cross-env NODE_ENV=production bun --filter @dreamy-ui/mcp build:production
```

*(If you also want to build the website locally and your DB/env is configured, `bun run build:production` runs `turbo build:production` across every workspace — note that `dreamy-ui-website`'s `build:production` runs `prisma generate && prisma migrate deploy && panda codegen && react-router build && bun run build:aot`.)*

### Verify build outputs before continuing

- Confirm `packages/mcp/dist/stdio.mjs` contains `https://dreamy-ui.com` and **does not** contain `http://localhost:3000`.
- Clean any unexpected stale files in `packages/mcp/dist/` before publishing (check `packages/mcp/package.json` `"files"` — only `dist` is packed, and `"bin"` points to `./dist/stdio.mjs`).
- Confirm `packages/react/dist/index.mjs` keeps its `"use client"` directive and `packages/cli/bin/index.js` exists.
- Optionally dry-run packing in each publishable package (`npm pack --dry-run`) to verify no stray files or missing `dist/` artifacts.

---

## 6. Run verification checks

```bash
bun run typecheck
bun run test
bun run fmt:check
bun run lint
```

- `bun run test` covers `@dreamy-ui/panda-preset`, `@dreamy-ui/registry`, `@dreamy-ui/cli`, and `@dreamy-ui/mcp` — it does **not** run website tests.
- When website code or Panda transforms changed, also run:
  ```bash
  bun --filter dreamy-ui-website test:transform
  bun --filter dreamy-ui-website check:transform
  ```
- If UI components changed visually, verify rendered DOM and computed styles in a real browser (Storybook via `bun run story` or Playwright via `cd website && bun run test:e2e`).

---

## 7. Commit and push

Stage only the intended release files (6 `package.json`, 6 `CHANGELOG.md`, `bun.lock`, `website/public/*`, and any synced `website/components/*` or release docs/blog updates). Inspect `git diff --stat` first.

Commit using the repo convention (plain version string, matching `3.0.1` and `2.1.5`):

```bash
git commit -m "X.Y.Z"
git push origin main
```

---

## 8. Deploy the website FIRST (or immediately with publish)

Deploy the website **before** publishing to npm (or verify it finishes right away) so `https://dreamy-ui.com/manifest.json` serves `X.Y.Z` as soon as users install the updated CLI/packages.

- Deployment uses `Dockerfile` (Coolify / `docker-compose.yml` with Redis and SQLite Prisma DB `DATABASE_URL=file:./prisma/data.db`).
- `Dockerfile` runs:
  1. `bun --filter @dreamy-ui/panda-preset build`
  2. `bun --filter @dreamy-ui/react build`
  3. `bun --filter dreamy-ui-website build` (`prisma generate && prisma migrate deploy && panda codegen && react-router build && bun run build:aot`)
  4. `bun --filter dreamy-ui-website docs:sync`
  5. Production prune + Prisma regenerate + AOT recompile
- Required runtime/build env vars: `GITHUB_TOKEN`, `VITE_SOURCE_REPO` (defaults to `dreamy-ui/dreamy-ui`), `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN`, `VITE_PUBLIC_POSTHOG_HOST`, `REDIS_URL` / `SERVICE_PASSWORD_64_REDIS`.
- Confirm `https://dreamy-ui.com/manifest.json` returns `"version": "X.Y.Z"` once live.

---

## 9. Publish packages to npm & push tags

- Verify npm authentication (and have 2FA/OTP ready if enabled):
  ```bash
  npm whoami
  ```
- Publish the 4 public `@dreamy-ui/*` packages via Changesets (this also creates git tags `@dreamy-ui/<pkg>@X.Y.Z`):
  ```bash
  bun run publish
  ```
  > **Warning:** Use `bun run publish` (or `bunx changeset publish`) — **never** bare `bun publish`, which invokes Bun's built-in publish command instead of Changesets.
- Push the created release tags:
  ```bash
  git push --tags
  ```

### GitHub Release note

- Creating a GitHub Release triggers `.github/workflows/npm-publish-github-packages.yml` (workflow name: **Release Check**).
- Despite its filename, that workflow **does not publish** to npm or GitHub Packages — it only runs `bun install --frozen-lockfile`, `bun run build:lib`, `bun run typecheck`, and `bun run test` on `release: [created]`.

---

## 10. Post-release verification

- Confirm all 4 npm packages serve `X.Y.Z`:
  ```bash
  npm view @dreamy-ui/panda-preset version
  npm view @dreamy-ui/react version
  npm view @dreamy-ui/cli version
  npm view @dreamy-ui/mcp version
  ```
- Confirm `https://dreamy-ui.com/manifest.json` returns `version: "X.Y.Z"` and matching `peerRequirements`.
- Smoke-check the live website (landing page, docs page, docs search `/api/docs/search`, and `docs:sync` updates).
- Confirm all 4 git tags (`@dreamy-ui/panda-preset@X.Y.Z`, `@dreamy-ui/react@X.Y.Z`, `@dreamy-ui/cli@X.Y.Z`, `@dreamy-ui/mcp@X.Y.Z`) are on `origin`.
- If a GitHub Release was created, confirm the **Release Check** workflow passed.
