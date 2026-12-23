import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/catalog";
import AddToCartButton from "./AddToCartButton";
import { buildWhatsAppLink, productInquiryMessage } from "@/lib/whatsapp";

/** Tarjeta simple: foto, nombre, precio y un solo botón. */
export default function ProductCard({ product }: { product: Product }) {
  const canBuy = !product.priceOnRequest && product.stock !== 0;
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <Link href={`/producto/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-brand-neutral">
          {product.image && (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
          {product.stock !== undefined ? (
            <span className="absolute left-2 top-2 rounded-full bg-brand-coral px-2 py-0.5 text-[10px] font-bold text-white">
              {product.stock > 0 ? `Quedan ${product.stock}` : "Agotado"}
            </span>
          ) : (
            product.badge && (
              <span className="absolute left-2 top-2 rounded-full bg-brand-coral px-2 py-0.5 text-[10px] font-bold text-white">
                {product.badge}
              </span>
            )
          )}
        </div>
        <div className="px-2.5 pt-2">
          <h3 className="line-clamp-2 min-h-[2.5em] text-[13px] leading-tight text-foreground sm:text-sm">{product.name}</h3>
          <p className="mt-1 text-[15px] font-extrabold text-brand-coral">
            {product.priceOnRequest ? "Consultar" : `S/ ${product.price.toFixed(2).replace(".", ",")}`}
          </p>
        </div>
      </Link>
      <div className="mt-auto px-2.5 pb-2.5 pt-2">
        {canBuy ? (
          <AddToCartButton
            slug={product.slug}
            className="w-full rounded-full bg-brand-teal py-2 text-[13px] font-bold text-white hover:bg-brand-teal-dark transition-colors"
          >
            Pedir
          </AddToCartButton>
        ) : (
          <a
            href={buildWhatsAppLink(productInquiryMessage(product))}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full rounded-full bg-[#25D366] py-2 text-center text-[13px] font-bold text-white"
          >
            {product.stock === 0 ? "Avísame por WhatsApp" : "Consultar"}
          </a>
        )}
      </div>
    </div>
  );
}
