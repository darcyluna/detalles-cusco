import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/catalog";
import AddToCartButton from "./AddToCartButton";
import { buildWhatsAppLink, productInquiryMessage } from "@/lib/whatsapp";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group rounded-xl transition-transform duration-300 hover:-translate-y-1">
      <Link href={`/producto/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-brand-neutral shadow-sm transition-shadow duration-300 group-hover:shadow-xl">
          {product.image && (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
          {product.badge && (
            <span className="absolute top-3 left-3 rounded-full bg-brand-coral px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
              {product.badge}
            </span>
          )}
        </div>
        <h3 className="mt-3 font-display text-base text-brand-teal">{product.name}</h3>
        <div className="mt-1 flex items-center gap-2">
          <p className="text-sm font-semibold text-brand-coral">
            {product.priceOnRequest ? "Precio por WhatsApp" : `S/ ${product.price.toFixed(2)}`}
          </p>
          {product.compareAtPrice && !product.priceOnRequest && (
            <p className="text-xs text-foreground/40 line-through">
              S/ {product.compareAtPrice.toFixed(2)}
            </p>
          )}
        </div>
        {product.stock !== undefined && (
          <p className="mt-0.5 text-xs font-semibold text-brand-coral-dark">
            {product.stock > 0 ? `¡Solo quedan ${product.stock}!` : "Agotado"}
          </p>
        )}
      </Link>

      {!product.priceOnRequest && product.stock !== 0 && (
      <AddToCartButton
        slug={product.slug}
        className="mt-2 w-full rounded-md border border-brand-teal px-3 py-2 text-xs font-semibold uppercase tracking-wide text-brand-teal hover:bg-brand-teal hover:text-white transition-colors"
      />
      )}
      <a
        href={buildWhatsAppLink(productInquiryMessage(product))}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-md bg-[#25D366]/10 px-3 py-2 text-xs font-semibold text-[#128C4A] hover:bg-[#25D366]/20 transition-colors"
      >
        <svg viewBox="0 0 32 32" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M16.004 3C9.377 3 4 8.373 4 15c0 2.37.69 4.58 1.885 6.44L4 29l7.76-1.84A11.9 11.9 0 0 0 16.004 27C22.63 27 28 21.627 28 15S22.63 3 16.004 3Zm0 21.6a9.55 9.55 0 0 1-4.87-1.33l-.35-.21-4.61 1.09 1.11-4.49-.23-.37A9.55 9.55 0 1 1 25.6 15a9.6 9.6 0 0 1-9.596 9.6Zm5.27-7.18c-.29-.14-1.71-.84-1.97-.94-.26-.1-.45-.14-.64.14-.19.29-.74.94-.9 1.13-.17.19-.33.21-.62.07-.29-.14-1.22-.45-2.32-1.43-.86-.76-1.44-1.71-1.61-2-.17-.29-.02-.45.13-.59.13-.13.29-.33.43-.5.14-.17.19-.29.29-.48.1-.19.05-.36-.02-.5-.07-.14-.64-1.54-.88-2.11-.23-.55-.47-.48-.64-.49h-.55c-.19 0-.5.07-.76.36-.26.29-1 1-1 2.42 0 1.42 1.03 2.8 1.17 3 .14.19 2.03 3.1 4.92 4.35.69.3 1.22.48 1.64.61.69.22 1.32.19 1.82.11.56-.08 1.71-.7 1.95-1.37.24-.67.24-1.25.17-1.37-.07-.12-.26-.19-.55-.33Z" />
        </svg>
        {product.priceOnRequest ? "Consultar precio por WhatsApp" : "Comprar por WhatsApp"}
      </a>
    </div>
  );
}
