<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-stacked-dark.svg">
    <img alt="drapeui" src="assets/brand/logo-stacked-light.svg" height="160">
  </picture>
</p>

<h3 align="center">Drape any design over your app. It just fits.</h3>

<p align="center">
  <a href="https://github.com/drapeui/drapeui/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/drapeui/drapeui/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1E6BF0"></a>
</p>

Found a design you love? drapeui reads its `DESIGN.md` and dresses your app in it: real theme, real motion, real components. One command, and your app looks the part.

> [!NOTE]
> drapeui is in early development. There's nothing to install yet. Star or watch the repo to follow along.

## What it will do

- **Apply a design with one command.** `npx drapeui apply <design>` turns a `DESIGN.md` into theme tokens, motion presets and components in your project.
- **Share designs in a community gallery.** Every design is a plain `DESIGN.md` in [`designs/`](designs), checked for contrast before it lands.
- **Work with your coding agent.** An Agent Skill, a shadcn-compatible registry and `llms.txt`, so an agent can apply a design as easily as you can.

## Roadmap

- [x] Brand and repository setup
- [ ] `DESIGN.md` parser and validator
- [ ] Theme and motion output
- [ ] `drapeui apply` CLI
- [ ] Gallery with the first 10 designs
- [ ] Agent Skill and registry
- [ ] Docs site

## Contributing

We'd love your help, and you don't have to write code to give it. Read the [contributing guide](CONTRIBUTING.md), then pick a [`good first issue`](https://github.com/drapeui/drapeui/labels/good%20first%20issue) or say hi in [Discussions](https://github.com/drapeui/drapeui/discussions).

## License

[MIT](LICENSE) © drapeui contributors
