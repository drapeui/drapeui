import Link from "next/link";
import { ENTRANCES } from "./patterns";

export default function EntranceLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Entrance lab</h1>
      <p className="mt-2 text-muted-foreground">
        What plays as a page first opens. Each pattern on its own page; use Replay to watch it
        again, and the switch to feel it calm, lively or springy.
      </p>
      <ul className="mt-8 space-y-5">
        {ENTRANCES.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/entrance/${p.slug}`}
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
