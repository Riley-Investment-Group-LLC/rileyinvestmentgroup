import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, business } from "@/lib/business";
import { organizationJsonLd } from "@/lib/seo";
import { stripeConfigured } from "@/lib/stripe";
import "./globals.css";

const sans = Source_Sans_3({ subsets: ["latin"], variable: "--font-sans" });
const serif = Fraunces({ subsets: ["latin"], variable: "--font-serif" });

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("/")),
  title: {
    default: `${business.shortName} · ${business.legalName}`,
    template: `%s · ${business.shortName}`,
  },
  description: business.description,
  icons: { icon: "/favicon.svg" },
  openGraph: {
    siteName: business.legalName,
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${serif.variable} font-sans antialiased`}>
        <JsonLd data={organizationJsonLd()} />
        <Header checkoutEnabled={stripeConfigured()} />
        <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
