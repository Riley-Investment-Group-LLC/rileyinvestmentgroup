export const business = {
  legalName: "Riley Investment Group LLC",
  shortName: "RIG",
  tagline: "Storage hardware, sold direct.",
  description:
    "Riley Investment Group LLC is an Indianapolis, Indiana company that sells storage hardware direct, including NVMe SSDs, portable SSDs, and memory cards.",
  city: "Indianapolis",
  region: "Indiana",
  country: "US",
  email: "info@rileyinvestmentgroup.com",
  phone: "317-951-6411",
  phoneHref: "tel:+13179516411",
  domain: "rileyinvestmentgroup.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://www.rileyinvestmentgroup.com",
  ebayStore: "rileyinvestments",
  ebayUrl: "https://www.ebay.com/str/rileyinvestments",
} as const;

export function absoluteUrl(path = "/"): string {
  const base = business.siteUrl.replace(/\/$/, "");
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
