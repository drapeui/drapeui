# Contributing to drapeui

Thanks for helping! This guide gets you from clone to pull request.

## Ways to help

- **Share an idea or a question** in [Discussions](https://github.com/drapeui/drapeui/discussions).
- **Fix a bug or build a feature.** Look for [`good first issue`](https://github.com/drapeui/drapeui/labels/good%20first%20issue) and [`help wanted`](https://github.com/drapeui/drapeui/labels/help%20wanted).
- **Add a design to the gallery.** See [`designs/`](designs).
- **See what's planned.** Everything before the first release is in [the v0.1 roadmap](https://github.com/drapeui/drapeui/issues/36).

Planning something bigger? Open an issue first so we can agree on the approach before you write a lot of code.

## Setup

You need [Node.js](https://nodejs.org) 22 or newer and [pnpm](https://pnpm.io) 10.

```sh
git clone https://github.com/drapeui/drapeui.git
cd drapeui
pnpm install
```

## Everyday commands

| Command          | What it does                             |
| ---------------- | ---------------------------------------- |
| `pnpm build`     | Build every package                      |
| `pnpm test`      | Run the tests                            |
| `pnpm typecheck` | Check types                              |
| `pnpm check`     | Lint and format check (Biome)            |
| `pnpm format`    | Fix formatting                           |
| `pnpm changeset` | Describe a change to a published package |

## Layout

```
packages/   libraries and the CLI
apps/       the docs site
designs/    community design gallery
assets/     brand files
```

## Pull requests

- One change per pull request.
- Run `pnpm check`, `pnpm typecheck` and `pnpm test` before you push. CI runs them too.
- If your change affects a published package, add a changeset with `pnpm changeset`.
- Fill in the pull request template: what changed, why, and how you checked it.

## Code of conduct

Everyone here follows the [Code of Conduct](https://github.com/drapeui/.github/blob/main/CODE_OF_CONDUCT.md).
