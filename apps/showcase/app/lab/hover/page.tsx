import Link from "next/link";
import { HOVERS } from "./patterns";

export default function HoverLabIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold">Hover lab</h1>
      <p className="mt-2 text-muted-foreground">
        What answers the pointer. Each pattern on its own page; try it with the mouse, with Tab, and
        on a phone.
      </p>
      <ul className="mt-8 space-y-5">
        {HOVERS.map((p) => (
          <li key={p.slug}>
            <Link
              className="text-primary underline-offset-4 hover:underline"
              href={`/lab/hover/${p.slug}`}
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
