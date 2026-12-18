import { describe, expect, it } from "vitest";
import { fontCatalog, mapFonts, matchFont, renderFontCss, resolveDesign } from "../src/index.js";

const design = (typography: string) =>
  resolveDesign(
    `---\nname: Test\ncolors:\n  primary: "#112233"\ntypography:\n${typography}\n---\n\n## Overview\n\nx\n`,
  );

describe("fontCatalog", () => {
  it("knows open fonts with their Fontsource ids", () => {
    expect(fontCatalog().get("inter")).toMatchObject({
      id: "inter",
      variable: true,
      google: true,
      category: "sans",
    });
    expect(fontCatalog().get("jetbrains mono")?.category).toBe("mono");
  });
});

describe("matchFont", () => {
  it("uses an open font as is", () => {
    expect(matchFont("'Inter', sans-serif", "sans")).toMatchObject({
      match: "exact",
      requested: "Inter",
    });
    expect(matchFont("IBM Plex Sans Variable", "sans").font?.family).toBe("IBM Plex Sans");
  });

  it("replaces proprietary fonts with a close open one", () => {
    expect(matchFont("sohne-var, 'SF Pro Display', system-ui", "sans")).toMatchObject({
      match: "substitute",
      requested: "sohne-var",
      font: { family: "Inter" },
    });
    expect(matchFont("'Airbnb Cereal VF', Circular, sans-serif", "sans").font?.family).toBe(
      "DM Sans",
    );
    expect(matchFont("Vodafone, Vodafone Rg, Helvetica Neue, Arial", "sans").font?.family).toBe(
      "Inter",
    );
    expect(matchFont("Editorial New", "heading").font?.family).toBe("Instrument Serif");
  });

  it("falls back by kind for unknown fonts", () => {
    expect(matchFont("Acme Sans", "sans")).toMatchObject({
      match: "fallback",
      font: { family: "Inter" },
    });
    expect(matchFont("Acme Serif, serif", "heading").font?.family).toBe("Source Serif 4");
    expect(matchFont("Acme Code", "mono").font?.family).toBe("JetBrains Mono");
  });

  it("keeps the platform font when the design asks for it", () => {
    expect(matchFont("system-ui, -apple-system, sans-serif", "sans")).toMatchObject({
      match: "system",
      font: undefined,
    });
    expect(matchFont(undefined, "mono").stack).toContain("monospace");
  });
});

describe("mapFonts", () => {
  const plan = mapFonts(
    design(`  display-lg:
    fontFamily: Canela
    fontWeight: 300
  body-md:
    fontFamily: Graphik
    fontWeight: 400
  body-strong:
    fontFamily: Graphik
    fontWeight: 600
  code:
    fontFamily: Berkeley Mono`),
  );

  it("reads body, heading and code fonts from token names", () => {
    expect(plan.sans).toMatchObject({
      requested: "Graphik",
      font: { family: "Inter" },
      weights: [400, 500, 600],
    });
    expect(plan.heading).toMatchObject({
      requested: "Canela",
      font: { family: "Fraunces" },
      weights: [300],
    });
    expect(plan.mono.font?.family).toBe("JetBrains Mono");
  });

  it("renders self-hosted Fontsource imports and the Tailwind theme", () => {
    const out = renderFontCss(plan);
    expect(out.packages).toEqual([
      "@fontsource-variable/inter",
      "@fontsource-variable/fraunces",
      "@fontsource-variable/jetbrains-mono",
    ]);
    expect(out.imports).toContain('@import "@fontsource-variable/inter";');
    expect(out.css).toContain(
      '--font-sans: "Inter Variable", ui-sans-serif, system-ui, sans-serif;',
    );
    expect(out.css).toContain('--font-heading: "Fraunces Variable", ui-serif, Georgia, serif;');
    expect(out.css).toContain("font-family: var(--font-heading);");
    // Beats next/font, which sets --font-sans with a class on <html>.
    expect(out.css).toMatch(/html:root \{\n {2}--font-sans: "Inter Variable"/);
  });

  it("can use Google Fonts instead", () => {
    const out = renderFontCss(plan, "google");
    expect(out.packages).toEqual([]);
    expect(out.imports[0]).toBe(
      '@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Fraunces:wght@300&family=JetBrains+Mono:wght@400;500;600&display=swap");',
    );
    expect(out.css).toContain("--font-sans: Inter, ui-sans-serif");
  });

  it("loads a shared body and heading font once", () => {
    const shared = mapFonts(
      design(
        `  body-md:\n    fontFamily: Inter\n  headline:\n    fontFamily: Inter\n    fontWeight: 700`,
      ),
    );
    const out = renderFontCss(shared);
    expect(out.packages).toEqual(["@fontsource-variable/inter"]);
    expect(out.css).not.toContain("@layer base");
  });
});

describe("matchFont naming", () => {
  it("calls a font from further down the design's stack a stand-in", () => {
    expect(matchFont("StyreneB, Inter, sans-serif", "sans")).toMatchObject({
      match: "substitute",
      requested: "StyreneB",
      font: { family: "Inter" },
    });
  });

  it("ignores weight words in names", () => {
    expect(matchFont("GT Walsheim Medium", "sans").font?.family).toBe("Plus Jakarta Sans");
  });
});
