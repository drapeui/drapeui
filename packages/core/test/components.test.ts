import { describe, expect, it } from "vitest";
import { mapComponents, readButtonSizes, renderComponentCss, resolveDesign } from "../src/index.js";

const plan = (components: string) =>
  mapComponents(
    resolveDesign(`---
name: Test
colors:
  primary: "#123456"
typography:
  label:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 700
    letterSpacing: 0.02em
components:
${components}
---
`),
  );

/** The size variants of a base-nova button.tsx, trimmed. */
const baseNova = `const buttonVariants = cva("…", {
  variants: {
    variant: { default: "bg-primary" },
    size: {
      default:
        "h-8 gap-1.5 px-2.5",
      sm: "h-7 gap-1 px-2.5",
      lg: "h-9 gap-1.5 px-2.5",
      icon: "size-8",
    },
  },
})`;

describe("mapComponents", () => {
  it("reads buttons, inputs, cards and badges by name", () => {
    const p = plan(`  button-primary:
    height: 44px
    padding: 10px 22px
    rounded: 999px
    typography: "{typography.label}"
  text-field:
    height: 40px
  card:
    padding: 28px
    shadow: 0 8px 24px rgba(0, 0, 0, 0.08)
    borderWidth: 0
  chip:
    padding: 2px 10px`);
    expect(p.button).toEqual({
      from: "components.button-primary",
      height: 44,
      paddingInline: "22px",
      radius: "9999px",
      fontWeight: 700,
      letterSpacing: "0.02em",
    });
    expect(p.input).toEqual({ from: "components.text-field", height: 40 });
    expect(p.card).toEqual({
      from: "components.card",
      padding: "28px",
      shadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
      borderWidth: 0,
    });
    expect(p.badge).toEqual({ from: "components.chip", padding: "2px 10px" });
  });

  it("skips components it can't use and refuses unsafe shadows", () => {
    const p = plan(`  button-primary:
    backgroundColor: "{colors.primary}"
  card:
    shadow: "0 0 red; } body { display: none"`);
    expect(p).toEqual({});
  });
});

describe("readButtonSizes", () => {
  it("reads the size classes and the default", () => {
    expect(readButtonSizes(baseNova)).toEqual({
      default: "h-8",
      classes: { "h-8": 8, "h-7": 7, "h-9": 9, "size-8": 8 },
    });
  });

  it("returns nothing for a file without size variants", () => {
    expect(readButtonSizes("export function Button() {}")).toBeUndefined();
  });
});

describe("renderComponentCss", () => {
  it("scales every button size from the design's height", () => {
    const css = renderComponentCss(plan("  button:\n    height: 40px\n    padding: 0 20px"), {
      buttonSizes: readButtonSizes(baseNova),
    });
    expect(css).toContain(
      '[data-slot="button"].h-8 {\n  height: 40px;\n  padding-inline: 20px;\n}',
    );
    expect(css).toContain('[data-slot="button"].h-7 {\n  height: 35px;\n}');
    expect(css).toContain('[data-slot="button"].size-8 {\n  height: 40px;\n  width: 40px;\n}');
  });

  it("leaves button heights alone when it doesn't know the sizes", () => {
    expect(renderComponentCss(plan("  button:\n    height: 40px"))).toBe("");
  });

  it("keeps Tailwind's rings when it adds a shadow, and can drop the outline", () => {
    const css = renderComponentCss(
      plan("  card:\n    shadow: 0 1px 2px black\n    borderWidth: 0"),
    );
    expect(css).toContain("var(--tw-ring-shadow, 0 0 #0000), 0 1px 2px black;");
    expect(css).toContain(
      '[data-slot="card"][class~="ring-1"] {\n  --tw-ring-shadow: 0 0 #0000;\n}',
    );
  });

  it("keeps ghost buttons flat and colours outlines", () => {
    const css = renderComponentCss(
      plan(
        `  button:\n    shadow: 0 2px 0 black\n    borderWidth: 2px\n    borderColor: "{colors.primary}"`,
      ),
    );
    expect(css).toMatch(
      /\[data-slot="button"\]\.bg-primary, .*\.border-border \{\n {2}box-shadow:/,
    );
    expect(css).not.toMatch(/\[data-slot="button"\] \{\n {2}box-shadow/);
    expect(css).toContain("border-color: #123456;");
    expect(css).toContain("--tw-ring-color: #123456;");
  });

  it("accepts theme variables as border colours", () => {
    const p = plan(`  card:\n    borderWidth: 2px\n    borderColor: var(--foreground)`);
    expect(p.card?.borderColor).toBe("var(--foreground)");
    const bad = plan(`  card:\n    borderWidth: 2px\n    borderColor: "red; color: blue"`);
    expect(bad.card?.borderColor).toBeUndefined();
  });

  it("writes nothing for an empty plan", () => {
    expect(renderComponentCss({})).toBe("");
  });
});
