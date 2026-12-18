import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "drapeui showcase",
  description: "A shadcn/ui app for trying drapeui designs on.",
};

/** `?dark` in the URL turns on dark mode, so screenshots can show both. */
const darkFromUrl =
  "if (location.search.includes('dark')) document.documentElement.classList.add('dark')";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed one-line script */}
        <script dangerouslySetInnerHTML={{ __html: darkFromUrl }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
