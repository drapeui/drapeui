# drapeui showcase

A plain shadcn/ui app (Next.js, Tailwind v4) for trying designs on. It's the app in the gallery screenshots, and CI builds it with every design.

```sh
pnpm --filter drapeui build
node ../../packages/cli/dist/cli.mjs apply ../../designs/meadow/DESIGN.md
pnpm dev
```

Open <http://localhost:3000>, or <http://localhost:3000/?dark> for dark mode. `git checkout app/globals.css` puts the stock shadcn theme back.
