---
"drapeui": minor
---

Add `drapeui lint`, `apply --explain` and font installs. `lint` lists a DESIGN.md's errors, warnings and notes and exits with 1 when it can't be applied. `--explain` says where every colour, radius, motion value and font came from. `apply` now installs the font packages with the project's own package manager (pnpm, yarn, bun or npm); `--no-install` prints the command instead.
