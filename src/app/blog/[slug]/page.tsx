import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogPosts, getBlogPostBySlug } from "@/data/blog";
import { getCategoryBySlug } from "@/lib/catalog";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.metaDescription,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.metaDescription,
      images: [`${SITE_URL}${post.coverImage}`],
      publishedTime: post.publishedAt,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const relatedCategory = post.relatedCategorySlug
    ? await getCategoryBySlug(post.relatedCategorySlug)
    : undefined;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription,
    image: [`${SITE_URL}${post.coverImage}`],
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: "Detalles Cusco" },
    publisher: { "@type": "Organization", name: "Detalles Cusco" },
  };

  return (
    <article className="bg-white">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <div className="relative aspect-[21/9] w-full overflow-hidden bg-brand-neutral">
        <Image src={post.coverImage} alt={post.title} fill sizes="100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      </div>

      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link href="/blog" className="text-sm font-semibold text-brand-coral hover:underline">
          ← Blog
        </Link>

        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">
          {post.category}
        </p>
        <h1 className="mt-2 font-display text-3xl text-brand-teal leading-tight">{post.title}</h1>
        <p className="mt-2 text-xs text-foreground/45">
          {new Date(post.publishedAt).toLocaleDateString("es-PE", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}{" "}
          · {post.readingMinutes} min de lectura
        </p>

        <div className="mt-8 space-y-4 text-foreground/80 leading-relaxed">
          {post.blocks.map((block, i) => {
            if (block.type === "h2") {
              return (
                <h2 key={i} className="pt-2 font-display text-xl text-brand-teal">
                  {block.text}
                </h2>
              );
            }
            if (block.type === "list") {
              return (
                <ul key={i} className="list-disc space-y-1.5 pl-5">
                  {block.items.map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              );
            }
            return <p key={i}>{block.text}</p>;
          })}
        </div>

        <div className="mt-10 rounded-2xl bg-brand-coral-light p-6 text-center">
          <p className="font-display text-lg text-brand-coral-dark">
            ¿Ya sabes qué quieres regalar?
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {relatedCategory && (
              <Link
                href={`/${relatedCategory.slug}`}
                className="rounded-full bg-brand-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-teal-dark transition-colors"
              >
                Ver catálogo de {relatedCategory.name}
              </Link>
            )}
            <a
              href={buildWhatsAppLink(`Hola, leí "${post.title}" en el blog y quiero pedir ayuda para elegir un detalle 🌸`)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-brand-coral px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-coral-dark transition-colors"
            >
              Preguntar por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
