# Contributing to Lamina

Thanks for taking a look. Lamina is a personal portfolio project, but fixes and ideas are welcome.

## Before you start

- Open an issue first for anything bigger than a small fix, so we can agree on it.
- Be kind. See the [Code of Conduct](CODE_OF_CONDUCT.md).

## Set up

```bash
git clone https://github.com/lamiakajal/lamina.git
cd lamina
npm install
cp .env.example .env.local
npm run dev
```

## Making a change

1. Create a branch: `git checkout -b feat/short-name` (or `fix/...`, `docs/...`).
2. Keep changes small and focused. One idea per commit.
3. Run `npm run typecheck` and `npm run build` before you push.
4. Open a pull request and describe what changed and why. Add a screenshot or short clip for visual changes.

## Commit messages

Short, present tense, with a prefix: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.

```text
feat: add a glass sponge to the hadal zone
fix: stop the preloader counter jumping back
```

## Adding an animal

1. Put a transparent-background picture in `media-src/creatures/<name>.png`, facing right.
2. Add the name to `CUTOUT` in `scripts/media.mjs` and run `npm run media`.
3. Add its swimming settings to `src/lib/species.ts` and its card to `src/lib/zones.ts`.

## Code style

- TypeScript, no `any` unless there is no other way.
- Comments explain why, not what.
- Keep the scroll loop free of React state: shared values live in `src/lib/store.ts`.
