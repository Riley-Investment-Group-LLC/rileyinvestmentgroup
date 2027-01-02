export const FULFILLMENT_METHODS = [
  "own_stock",
  "dropship_tdsynnex",
  "dropship_ingram",
  "private_label",
] as const;

export type FulfillmentMethod = (typeof FULFILLMENT_METHODS)[number];

export const STOCK_STATUSES = ["in_stock", "low_stock", "out_of_stock", "preorder"] as const;

export type StockStatus = (typeof STOCK_STATUSES)[number];

export type Product = {
  sku: string;
  slug: string;
  title: string;
  brand: string;
  brand_owned?: boolean;
  mpn: string;
  upc?: string;
  category: string;
  price: number;
  images: string[];
  description: string;
  specs: Record<string, string>;
  stock_status: StockStatus;
  fulfillment: FulfillmentMethod;
  ebay_url?: string;
  featured?: boolean;
  sample?: boolean;
};

export type CatalogFile = {
  version: number;
  currency: "USD";
  updated_at?: string;
  products: Product[];
};

export type CartLine = {
  sku: string;
  quantity: number;
};

export type OrderStatus = "pending_payment" | "paid" | "payment_failed" | "cancelled";

export type FulfillmentFlag = "manual_review";

export type OrderRecord = {
  id: string;
  stripe_session_id: string;
  status: OrderStatus;
  fulfillment_flag: FulfillmentFlag;
  payment_method: string | null;
  customer_email: string | null;
  amount_total: number | null;
  currency: string;
  lines: Array<{
    sku: string;
    title: string;
    quantity: number;
    unit_price: number;
    fulfillment: FulfillmentMethod;
  }>;
  created_at: string;
  updated_at: string;
};

export type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  company: string;
  message: string;
  created_at: string;
};

export type NewsletterSignup = {
  email: string;
  created_at: string;
};
