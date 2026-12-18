---
"drapeui": minor
---

Add `drapeui apply --dry-run`, which prints a coloured diff of what would change and writes nothing, and `drapeui undo`, which restores the stylesheet from the backup `apply` now takes in `.drapeui/` before every change. `drapeui undo --list` shows the history, and the first `apply` offers to add `.drapeui/` to `.gitignore`.
