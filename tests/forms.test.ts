import { afterEach, describe, expect, it } from "vitest";
import { canPersistSubmissions } from "../src/lib/store";
import { stripeConfigured } from "../src/lib/stripe";

const originalDatabaseUrl = process.env.DATABASE_URL;
const originalNodeEnv = process.env.NODE_ENV;
const originalStripe = process.env.STRIPE_SECRET_KEY;

afterEach(() => {
  process.env.DATABASE_URL = originalDatabaseUrl;
  Object.assign(process.env, { NODE_ENV: originalNodeEnv });
  process.env.STRIPE_SECRET_KEY = originalStripe;
});

describe("submission persistence", () => {
  it("requires a database in production", () => {
    delete process.env.DATABASE_URL;
    Object.assign(process.env, { NODE_ENV: "production" });
    expect(canPersistSubmissions()).toBe(false);
  });

  it("allows the local file store outside production", () => {
    delete process.env.DATABASE_URL;
    Object.assign(process.env, { NODE_ENV: "test" });
    expect(canPersistSubmissions()).toBe(true);
  });
});

describe("stripe configuration", () => {
  it("is off until STRIPE_SECRET_KEY is set", () => {
    delete process.env.STRIPE_SECRET_KEY;
    expect(stripeConfigured()).toBe(false);
    process.env.STRIPE_SECRET_KEY = "sk_test_example";
    expect(stripeConfigured()).toBe(true);
  });
});
