---
"@drapeui/core": patch
---

The design's fonts now win over `next/font`, which sets `--font-sans` with a class on `<html>`. Before, Next.js projects kept their body font and only headings changed.
