import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { blogPosts } from "@/data/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Guías e ideas sobre flores, regalos y detalles con delivery en Cusco: precios, diferencias entre productos y recomendaciones para cada ocasión.",
  alternates: { canonical: "/blog" },
};

const CARD_ACCENTS = [
  "bg-brand-sky-light text-brand-sky",
  "bg-brand-sun-light text-brand-sun",
  "bg-brand-violet-light text-brand-violet",
  "bg-brand-leaf-light text-brand-leaf",
];

export default function BlogIndexPage() {
  const sorted = [...blogPosts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return (
    <div className="bg-gradient-to-b from-brand-sky-light/40 via-white to-white">
      <div className="mx-auto max-w-5xl px-4 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">
          Guías e ideas
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl text-brand-teal">
          Blog de Detalles Cusco
        </h1>
        <p className="mt-3 max-w-2xl text-foreground/70">
          Precios reales, diferencias entre productos y recomendaciones para elegir el
          detalle correcto en Cusco, sin información inventada.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {sorted.map((post, i) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-brand-neutral">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <span
                  className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${CARD_ACCENTS[i % CARD_ACCENTS.length]}`}
                >
                  {post.category}
                </span>
                <h2 className="mt-3 font-display text-lg text-brand-teal group-hover:text-brand-coral transition-colors">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm text-foreground/65">{post.excerpt}</p>
                <p className="mt-3 text-xs text-foreground/45">{post.readingMinutes} min de lectura</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
