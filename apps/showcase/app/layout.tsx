import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Fonts the way `create-next-app` and `shadcn init` set them up, so the showcase starts
// where real projects start.
const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "drapeui showcase",
  description: "A shadcn/ui app for trying drapeui designs on.",
};

/** `?dark` in the URL turns on dark mode, so screenshots can show both. */
const darkFromUrl =
  "if (location.search.includes('dark')) document.documentElement.classList.add('dark')";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed one-line script */}
        <script dangerouslySetInnerHTML={{ __html: darkFromUrl }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
