import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Copies the root `site/` folder into the Next.js public directory so the
 * marketing site is served as plain static files.
 *
 * `site/` stays the single source of truth; this keeps Next's static handling
 * (and every host) simple. Runs automatically before `dev` and `build`.
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const source = path.join(root, "site");
const target = path.join(root, "apps", "web", "public", "site");

async function sync() {
  try {
    await fs.access(source);
  } catch {
    console.log("[site] no site/ directory found — skipping");
    return;
  }

  await fs.rm(target, { recursive: true, force: true });
  await fs.mkdir(target, { recursive: true });
  await fs.cp(source, target, { recursive: true });

  const files = await fs.readdir(target);
  console.log(`[site] synced ${files.length} file(s) → apps/web/public/site`);
}

await sync();
