import { describe, expect, it } from "vitest";
import { mapTypeScale, renderTypeScaleCss, resolveDesign } from "../src/index.js";

const scale = (typography: string) =>
  mapTypeScale(
    resolveDesign(
      `---\nname: Test\ncolors:\n  primary: "#123456"\ntypography:\n${typography}\n---\n`,
    ),
  );

describe("mapTypeScale", () => {
  it("sets the base and small steps from body and label tokens", () => {
    const { steps } = scale(`  body-md:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 600`);
    expect(steps.base).toEqual({
      size: "1.0625rem",
      lineHeight: "1.6",
      from: "typography.body-md",
    });
    expect(steps.sm).toEqual({ size: "0.8125rem", from: "typography.label" });
  });

  it("puts each heading on its nearest step and spreads the heading character", () => {
    const { steps } = scale(`  display-lg:
    fontFamily: Inter
    fontSize: 46px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.03em
  headline:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 600`);
    expect(steps["5xl"]).toMatchObject({ size: "2.875rem", weight: 700, letterSpacing: "-0.03em" });
    expect(steps["3xl"]).toMatchObject({
      size: "1.75rem",
      weight: 600,
      from: "typography.headline",
    });
    // Steps no token sets get the display token's character, but keep their size.
    expect(steps["4xl"]).toEqual({
      lineHeight: "1.05",
      letterSpacing: "-0.03em",
      weight: 700,
      from: "heading",
    });
    expect(steps["2xl"]?.size).toBeUndefined();
    expect(steps.xl).toBeUndefined();
  });

  it("leaves sizes far from any step alone", () => {
    const { steps } = scale(`  display:
    fontFamily: Inter
    fontSize: 200px
    fontWeight: 800`);
    expect(Object.values(steps).every((s) => s.size === undefined)).toBe(true);
    expect(steps["6xl"]).toEqual({ weight: 800, from: "heading" });
  });

  it("renders Tailwind theme variables, or nothing", () => {
    const css = renderTypeScaleCss(
      scale(`  body:
    fontFamily: Inter
    fontSize: 15px
    lineHeight: 22px`),
    );
    expect(css).toBe(
      "/* Type scale */\n@theme {\n  --text-base: 0.9375rem;\n  --text-base--line-height: 22px;\n}\n",
    );
    expect(renderTypeScaleCss({ steps: {} })).toBe("");
  });
});
