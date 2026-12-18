---
"@drapeui/core": minor
"drapeui": minor
---

Apply component tokens to shadcn/ui components. Buttons, inputs, cards and badges take the design's height, padding, corners and button type, plus `shadow`, `borderWidth` and `borderColor` (drapeui extensions). Rules target shadcn's `data-slot` attributes, so the user's component files stay untouched. Every button size scales with the design's height, read from the project's own `button.tsx`. `apply` lists the changes in its summary.
