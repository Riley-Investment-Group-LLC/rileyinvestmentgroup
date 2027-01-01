export const business = {
  legalName: "Riley Investment Group LLC",
  shortName: "RIG",
  tagline: "Computer hardware, sold direct.",
  description:
    "Riley Investment Group LLC is an Indianapolis, Indiana company that sells computer hardware direct, including storage, graphics, servers, and related components.",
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
