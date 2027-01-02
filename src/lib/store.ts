import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Pool } from "pg";
import type { ContactSubmission, NewsletterSignup, OrderRecord } from "./types";

type StoreShape = {
  orders: OrderRecord[];
  contacts: ContactSubmission[];
  newsletter: NewsletterSignup[];
};

const dataDir = path.join(process.cwd(), ".data");
const dataFile = path.join(dataDir, "store.json");

let pool: Pool | null = null;
let schemaReady: Promise<void> | null = null;

function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  }
  return pool;
}

/** Production needs Postgres. Local development can use the file store. */
export function canPersistSubmissions(): boolean {
  if (process.env.DATABASE_URL) return true;
  return process.env.NODE_ENV !== "production";
}

async function ensureSchema(db: Pool): Promise<void> {
  if (!schemaReady) {
    schemaReady = db.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        stripe_session_id TEXT UNIQUE NOT NULL,
        status TEXT NOT NULL,
        fulfillment_flag TEXT NOT NULL,
        payment_method TEXT,
        customer_email TEXT,
        amount_total INTEGER,
        currency TEXT NOT NULL,
        lines JSONB NOT NULL,
        created_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        company TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS newsletter_signups (
        email TEXT PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL
      );
    `).then(() => undefined);
  }
  await schemaReady;
}

async function readFileStore(): Promise<StoreShape> {
  try {
    const raw = await readFile(dataFile, "utf8");
    return JSON.parse(raw) as StoreShape;
  } catch {
    return { orders: [], contacts: [], newsletter: [] };
  }
}

async function writeFileStore(store: StoreShape): Promise<void> {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, JSON.stringify(store, null, 2));
}

export async function upsertOrder(order: OrderRecord): Promise<void> {
  const db = getPool();
  if (db) {
    await ensureSchema(db);
    await db.query(
      `INSERT INTO orders (
        id, stripe_session_id, status, fulfillment_flag, payment_method, customer_email,
        amount_total, currency, lines, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11)
      ON CONFLICT (stripe_session_id) DO UPDATE SET
        status = EXCLUDED.status,
        payment_method = EXCLUDED.payment_method,
        customer_email = EXCLUDED.customer_email,
        amount_total = EXCLUDED.amount_total,
        lines = EXCLUDED.lines,
        updated_at = EXCLUDED.updated_at`,
      [
        order.id,
        order.stripe_session_id,
        order.status,
        order.fulfillment_flag,
        order.payment_method,
        order.customer_email,
        order.amount_total,
        order.currency,
        JSON.stringify(order.lines),
        order.created_at,
        order.updated_at,
      ],
    );
    return;
  }

  const store = await readFileStore();
  const index = store.orders.findIndex((item) => item.stripe_session_id === order.stripe_session_id);
  if (index >= 0) store.orders[index] = { ...store.orders[index], ...order, id: store.orders[index].id };
  else store.orders.push(order);
  await writeFileStore(store);
}

export async function getOrderBySession(sessionId: string): Promise<OrderRecord | null> {
  const db = getPool();
  if (db) {
    await ensureSchema(db);
    const result = await db.query(`SELECT * FROM orders WHERE stripe_session_id = $1`, [sessionId]);
    const row = result.rows[0];
    if (!row) return null;
    return {
      ...row,
      lines: row.lines,
      created_at: new Date(row.created_at).toISOString(),
      updated_at: new Date(row.updated_at).toISOString(),
    } as OrderRecord;
  }
  const store = await readFileStore();
  return store.orders.find((item) => item.stripe_session_id === sessionId) ?? null;
}

export async function saveContact(submission: ContactSubmission): Promise<void> {
  const db = getPool();
  if (db) {
    await ensureSchema(db);
    await db.query(
      `INSERT INTO contact_submissions (id, name, email, company, message, created_at)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [submission.id, submission.name, submission.email, submission.company, submission.message, submission.created_at],
    );
    return;
  }
  const store = await readFileStore();
  store.contacts.push(submission);
  await writeFileStore(store);
}

export async function saveNewsletter(signup: NewsletterSignup): Promise<"created" | "exists"> {
  const db = getPool();
  if (db) {
    await ensureSchema(db);
    const result = await db.query(
      `INSERT INTO newsletter_signups (email, created_at) VALUES ($1,$2)
       ON CONFLICT (email) DO NOTHING`,
      [signup.email, signup.created_at],
    );
    return result.rowCount ? "created" : "exists";
  }
  const store = await readFileStore();
  if (store.newsletter.some((item) => item.email === signup.email)) return "exists";
  store.newsletter.push(signup);
  await writeFileStore(store);
  return "created";
}
