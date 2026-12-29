import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/catalog";
import AddToCartButton from "./AddToCartButton";
import { buildWhatsAppLink, productInquiryMessage } from "@/lib/whatsapp";

/** Tarjeta simple: foto, nombre, precio y un solo botón. */
export default function ProductCard({ product }: { product: Product }) {
  const canBuy = !product.priceOnRequest && product.stock !== 0;
  return (
    <div className="group flex h-full flex-col">
      <Link href={`/producto/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-neutral">
          {product.image && (
            <div className="absolute inset-x-[5%] top-1/2 aspect-[15/17] -translate-y-1/2 overflow-hidden rounded-xl">
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                className="object-contain"
              />
            </div>
          )}
          {product.stock !== undefined ? (
            <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-brand-teal">
              {product.stock > 0 ? `Quedan ${product.stock}` : "Agotado"}
            </span>
          ) : (
            product.badge && (
              <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-brand-teal">
                {product.badge}
              </span>
            )
          )}
        </div>
        <div className="pt-2">
          <h3 className="line-clamp-2 min-h-[2.6em] text-sm font-medium leading-tight">{product.name}</h3>
          {product.resumen && (
            <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-foreground/60">{product.resumen}</p>
          )}
          <p className="mt-0.5 text-sm font-semibold text-brand-coral">
            {product.priceOnRequest ? "Consultar" : `S/ ${product.price.toFixed(2).replace(".", ",")}`}
          </p>
        </div>
      </Link>
      <div className="mt-auto pt-2">
        {canBuy ? (
          <AddToCartButton
            slug={product.slug}
            className="h-10 w-full rounded-[14px] bg-brand-coral text-sm font-semibold text-white hover:bg-brand-coral-dark transition-colors"
          >
            Pedir
          </AddToCartButton>
        ) : (
          <a
            href={buildWhatsAppLink(productInquiryMessage(product))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 w-full items-center justify-center rounded-[14px] bg-brand-teal-light text-sm font-semibold text-brand-teal"
          >
            {product.stock === 0 ? "Avísame por WhatsApp" : "Consultar"}
          </a>
        )}
      </div>
    </div>
  );
}
