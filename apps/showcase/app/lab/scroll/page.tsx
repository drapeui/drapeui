import Link from "next/link";
import { PATTERNS } from "./patterns";

export default function ScrollLab() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Scroll lab</h1>
      <p className="mt-2 text-muted-foreground">
        Each pattern on its own page, as tested for the scroll guide.
      </p>
      <ul className="mt-8 space-y-5">
        {PATTERNS.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/scroll/${p.slug}`}
            >
              {p.title}
            </Link>
            <p className="text-sm text-muted-foreground">{p.hint}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
