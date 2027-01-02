#!/usr/bin/env node
/**
 * Import a product catalog from CSV or JSON.
 *
 *   node scripts/import-catalog.mjs --in export.csv --out data/catalog.json
 *   node scripts/import-catalog.mjs --in export.json --out data/catalog.json
 *
 * Internal cost, margin, and wholesale columns are dropped and never written.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const FULFILLMENT = new Set(["own_stock", "dropship_tdsynnex", "dropship_ingram", "private_label"]);
const STOCK = new Set(["in_stock", "low_stock", "out_of_stock", "preorder"]);
const FORBIDDEN = [
  "cost",
  "unit_cost",
  "wholesale",
  "wholesale_cost",
  "distributor_cost",
  "cogs",
  "margin",
  "profit",
];

function arg(name, fallback) {
  const index = process.argv.indexOf(name);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  return fallback;
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (quoted) {
      if (char === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") {
      cell += char;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((item) => item.some((value) => value.trim() !== ""));
  if (!header) return [];
  return body.map((values) => {
    const record = {};
    header.forEach((key, index) => {
      record[key.trim()] = values[index] ?? "";
    });
    return record;
  });
}

function parseList(value) {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  const text = String(value ?? "").trim();
  if (!text) return [];
  if (text.startsWith("[")) return JSON.parse(text);
  return text.split("|").map((item) => item.trim()).filter(Boolean);
}

function parseSpecs(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, String(item)]));
  }
  const text = String(value ?? "").trim();
  if (!text) return {};
  if (text.startsWith("{")) return JSON.parse(text);
  return Object.fromEntries(
    text.split("|").map((pair) => {
      const [key, ...rest] = pair.split("=");
      return [key.trim(), rest.join("=").trim()];
    }),
  );
}

function truthy(value) {
  if (typeof value === "boolean") return value;
  return ["1", "true", "yes", "y"].includes(String(value ?? "").trim().toLowerCase());
}

function stripForbidden(record) {
  const clean = { ...record };
  for (const key of Object.keys(clean)) {
    if (FORBIDDEN.includes(key.toLowerCase())) delete clean[key];
  }
  return clean;
}

function normalizeProduct(raw) {
  const record = stripForbidden(raw);
  const title = String(record.title ?? "").trim();
  const sku = String(record.sku ?? "").trim();
  if (!sku || !title) {
    throw new Error("Each imported row needs sku and title.");
  }
  const fulfillment = String(record.fulfillment ?? record.source ?? "").trim();
  const mappedFulfillment =
    fulfillment === "dropship" ? "dropship_tdsynnex" : fulfillment === "own_stock" ? "own_stock" : fulfillment;
  if (!FULFILLMENT.has(mappedFulfillment)) {
    throw new Error(`Invalid fulfillment for ${sku}: ${fulfillment || "(missing)"}`);
  }
  const stock = String(record.stock_status ?? "in_stock").trim();
  if (!STOCK.has(stock)) {
    throw new Error(`Invalid stock_status for ${sku}: ${stock}`);
  }
  const price = Number(record.price);
  if (!(price > 0)) {
    throw new Error(`Invalid price for ${sku}`);
  }
  const images = parseList(record.images);
  if (!images.length) {
    throw new Error(`Product ${sku} needs at least one image.`);
  }
  const product = {
    sku,
    slug: String(record.slug || slugify(title)),
    title,
    brand: String(record.brand ?? "").trim(),
    brand_owned: truthy(record.brand_owned),
    mpn: String(record.mpn ?? "").trim(),
    category: String(record.category ?? "hardware").trim() || "hardware",
    price,
    images,
    description: String(record.description ?? "").trim(),
    specs: parseSpecs(record.specs),
    stock_status: stock,
    fulfillment: mappedFulfillment,
    featured: truthy(record.featured),
  };
  const upc = String(record.upc ?? "").trim();
  if (upc) product.upc = upc;
  const ebayUrl = String(record.ebay_url ?? "").trim();
  if (ebayUrl) product.ebay_url = ebayUrl;
  if (truthy(record.sample)) product.sample = true;
  return product;
}

async function main() {
  const input = arg("--in");
  const output = arg("--out", "data/catalog.json");
  if (!input) {
    console.error("Usage: node scripts/import-catalog.mjs --in <file.csv|file.json> [--out data/catalog.json]");
    process.exit(1);
  }

  const raw = await readFile(path.resolve(input), "utf8");
  const parsed = input.endsWith(".json") ? JSON.parse(raw) : parseCsv(raw);
  const rows = Array.isArray(parsed) ? parsed : parsed.products;
  if (!Array.isArray(rows)) {
    throw new Error("JSON import must be an array or an object with a products array.");
  }

  const products = rows.map(normalizeProduct);
  const catalog = {
    version: 1,
    currency: "USD",
    updated_at: new Date().toISOString().slice(0, 10),
    products,
  };
  await writeFile(path.resolve(output), `${JSON.stringify(catalog, null, 2)}\n`);
  console.log(`Wrote ${products.length} products to ${output}. Cost fields were ignored.`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
