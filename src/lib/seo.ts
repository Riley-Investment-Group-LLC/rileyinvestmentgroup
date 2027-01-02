import type { Metadata } from "next";
import { absoluteUrl, business } from "./business";
import type { Product } from "./types";

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = absoluteUrl(input.path);
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: business.legalName,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      title: input.title,
      description: input.description,
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: business.legalName,
    alternateName: business.shortName,
    url: absoluteUrl("/"),
    email: business.email,
    telephone: business.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: business.city,
      addressRegion: "IN",
      addressCountry: business.country,
    },
  };
}

export function productJsonLd(product: Product) {
  const availability =
    product.stock_status === "out_of_stock"
      ? "https://schema.org/OutOfStock"
      : product.stock_status === "preorder"
        ? "https://schema.org/PreOrder"
        : "https://schema.org/InStock";

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    mpn: product.mpn,
    ...(product.upc ? { gtin: product.upc } : {}),
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    image: product.images.map((image) => (image.startsWith("http") ? image : absoluteUrl(image))),
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/products/${product.slug}`),
      priceCurrency: "USD",
      price: product.price.toFixed(2),
      availability,
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: business.legalName,
      },
    },
  };
}
