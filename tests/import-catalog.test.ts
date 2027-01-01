import { mkdtemp, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);

describe("import script", () => {
  it("loads CSV rows and drops cost and margin columns", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "rig-import-"));
    const out = path.join(dir, "catalog.json");
    await execFileAsync("node", [
      "scripts/import-catalog.mjs",
      "--in",
      "data/sample-import.csv",
      "--out",
      out,
    ]);
    const catalog = JSON.parse(await readFile(out, "utf8"));
    expect(catalog.products).toHaveLength(1);
    expect(catalog.products[0].sku).toBe("SAMPLE-IMPORT-1");
    expect(catalog.products[0].fulfillment).toBe("private_label");
    expect(JSON.stringify(catalog)).not.toMatch(/cost|margin|12\.34/);
  });
});
