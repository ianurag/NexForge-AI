import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Removes a production build before `next dev` starts.
 *
 * Mixing the two is what produces the `ENOENT .../server/pages/_document.js`
 * runtime error: Next's dev server expects dev artifacts, but `next build`
 * replaced the `.next` tree with a production one. Cleaning on boot makes the
 * failure impossible instead of relying on remembering to do it.
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const nextDir = path.resolve(here, "..", "apps", "web", ".next");
const buildId = path.join(nextDir, "BUILD_ID");

try {
  await fs.access(buildId);
  await fs.rm(nextDir, { recursive: true, force: true });
  console.log("[dev] removed stale production build from apps/web/.next");
} catch {
  /* no production build present — nothing to do */
}
