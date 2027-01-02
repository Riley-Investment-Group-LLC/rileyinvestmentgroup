# RIG storefront

Public storefront for **Riley Investment Group LLC** (`RIG`), an Indianapolis, Indiana company that sells storage hardware direct.

This repository previously held an internal business-management dashboard. That app is replaced here by the customer-facing store. The earlier API still lives in the separate `tarjeta` repository and is not part of this storefront.

The live domain `https://www.rileyinvestmentgroup.com` currently deploys from this GitHub repository to **Vercel**. Merging this work will change what that Vercel project serves. Do not merge until the owner has reviewed the catalog, policies, and Stripe setup.

## What v1 includes

- Home, catalog, product pages, cart, About, Contact, Articles, and policy pages
- Versioned catalog in `data/catalog.json`
- Own-stock NVMe SSDs, portable SSDs, and memory cards
- eBay purchase links while Stripe is not configured
- Stripe Checkout with dynamic payment methods from the Dashboard, once `STRIPE_SECRET_KEY` is set
- Server-side price and availability checks
- Webhook handling that records orders and flags them for **manual** fulfillment
- Contact form and newsletter signup storage, with email fallback when no database is configured
- SEO basics: metadata, Open Graph tags, JSON-LD, sitemap, robots.txt, RSS

Distributor integrations are **not** built. Paid orders are recorded and flagged for manual review. Nothing in this app places a TD SYNNEX, Ingram Micro, or other purchase order.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without Stripe keys, the catalog, forms, and articles still work. Product pages use **Buy on eBay**, and the cart stays off. Checkout returns a clear “not configured” message if it is called anyway.

```bash
npm run lint
npm test
npm run build
```

## Environment variables

Names only. Put real values in the host’s environment settings, never in git.

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL, no trailing slash |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (`pk_test_…` now, `pk_live_…` later) |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_…` now, `sk_live_…` later). Website cart and checkout stay off until this is set |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for `/api/webhooks/stripe` |
| `STRIPE_TAX_ENABLED` | `true` only after Stripe Tax and an Indiana registration are set up |
| `DATABASE_URL` | Postgres URL for orders, contact messages, and newsletter emails |
| `OWNER_NOTIFY_EMAIL` | Inbox for paid-order notices |
| `CONTACT_TO_EMAIL` | Inbox for contact-form notices |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `SMTP_FROM` | Optional mail relay. If unset, submissions are stored and not emailed |

Local development stores orders and form submissions in `.data/store.json` when `DATABASE_URL` is empty. Production on Vercel needs Postgres, because the filesystem does not persist. Until `DATABASE_URL` is set, the contact form and newsletter return a temporary-unavailable message and point buyers to email.

The owner already has a Stripe business account. Keep using test keys until the catalog, policies, webhook, and tax settings are ready, then swap in live keys in the host environment.

## Catalog

Schema: `data/catalog.schema.json`.

Each product has:

- `sku`, `slug`, `title`, `brand`, `mpn`, `category`
- `price`, `images`, `description`, `specs`
- `stock_status`: `in_stock` \| `low_stock` \| `out_of_stock` \| `preorder`
- `fulfillment`: `own_stock` \| `dropship_tdsynnex` \| `dropship_ingram` \| `private_label`
- optional `upc`, `ebay_url`, `brand_owned`, `featured`, and `sample`

The public pages stay source-agnostic. They show availability, not distributor names. Fulfillment checks go through `src/lib/fulfillment.ts`. Later distributor feeds can implement that interface. v1 only reads the catalog.

**Never add cost, wholesale, or margin fields to the catalog.** The loader and importer reject or drop those columns.

Current catalog rows are the nine own-stock items from the RIG eBay store. Two listings had no seller SKU; those rows use the manufacturer part number as `sku`. Product photos are stored in `public/products/` as WebP files.

### Add or replace products

1. Edit `data/catalog.json`, or import a CSV/JSON export.
2. Keep slugs lowercase with hyphens.
3. Put images in `public/products/` or use absolute image URLs.
4. Set `fulfillment` to the source-agnostic method for that row.

Import:

```bash
npm run import:catalog -- --in path/to/export.csv --out data/catalog.json
npm run import:catalog -- --in path/to/export.json --out data/catalog.json
```

CSV columns match the schema. `images` can be a `|`-separated list. `specs` can be JSON or `Key=Value|Key=Value`. Cost and margin columns are ignored.

## Articles

Add a markdown file in `content/articles/`:

```md
---
title: Post title
slug: post-title
description: One-sentence summary.
date: 2027-01-02
---

Article body.
```

The articles index, article pages, sitemap, and `/feed.xml` pick the file up on the next build. A daily content routine can add posts by pull request.

## Checkout, tax, and fulfillment

Until `STRIPE_SECRET_KEY` is present, each product’s primary action is **Buy on eBay**. After the key is set, Stripe Checkout turns on and eBay remains a secondary link.

1. The cart sends only SKUs and quantities.
2. The server loads the current catalog price, checks the fulfillment adapter, and creates a Stripe Checkout Session.
3. Checkout Sessions omit `payment_method_types`, so Stripe uses dynamic payment methods and offers whatever is enabled in the Dashboard. Cards work with the account’s current settings. **US bank account (ACH) appears only after it is enabled in the Stripe Dashboard.** Do not hard-code `us_bank_account` while ACH is off; Checkout Session creation can fail.
4. ACH is a delayed method: the order stays `pending_payment` until `checkout.session.async_payment_succeeded`. The webhook still handles `checkout.session.async_payment_failed`.
5. Point a Stripe webhook at `https://<your-domain>/api/webhooks/stripe` for:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.async_payment_failed`
6. A paid order is stored with `fulfillment_flag: manual_review`. The owner is emailed if SMTP is configured. **Do not ship, and do not place a distributor order, until a person reviews the order.** Failed or unverified ACH payments must not be fulfilled.

### Stripe Tax for Indiana

1. In the Stripe Dashboard, enable Stripe Tax.
2. Set the business origin address in Indiana.
3. Add an Indiana sales-tax registration.
4. Set `STRIPE_TAX_ENABLED=true`.
5. Place a test order with an Indiana shipping address and confirm tax appears on the Checkout page.

Until that flag is true, Checkout collects addresses but does not ask Stripe to calculate tax. Confirm the Indiana treatment with the owner’s tax advisor before live sales. This README is setup guidance, not tax advice.

### Stripe fees

Published US standard pricing, which can change and which custom accounts may not match:

- Domestic cards: **2.9% + $0.30** per successful charge. International cards and currency conversion cost more. See [Stripe pricing](https://stripe.com/pricing).
- ACH Direct Debit: **0.8%**, capped at **$5.00**, with standard settlement. Instant verification can add a Financial Connections fee. See [Stripe local payment method pricing](https://stripe.com/pricing/local-payment-methods).

ACH is the lower-fee option on larger orders. It is slower to confirm, and a bank payment can still fail after Checkout. Fulfill only after the payment succeeds.

## Contact and newsletter

`/contact` stores each message and emails `CONTACT_TO_EMAIL` when SMTP and a database are configured.

Newsletter signups are stored only. No third-party email sender is wired yet.

## Deploy

This repository is already connected to Vercel:

- Project host: Vercel
- Default Vercel URL: `https://rileyinvestmentgroup.vercel.app`
- Custom domain: `https://www.rileyinvestmentgroup.com`

On Vercel, set the environment variables above, add a Postgres database, and set the Stripe webhook URL after checkout is ready.

A production checklist:

1. Review the own-stock catalog, photos, and eBay links.
2. Review shipping, privacy, and terms text.
3. Add Stripe test keys, then live keys when ready.
4. Set the contact and order notification inbox.
5. Confirm the domain still points at the intended host.

## Business contact kept from the previous site

- Riley Investment Group LLC
- Indianapolis, Indiana
- `info@rileyinvestmentgroup.com`
- `317-951-6411`
- `rileyinvestmentgroup.com`
