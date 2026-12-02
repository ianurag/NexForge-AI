import { promises as fs } from "node:fs";
import path from "node:path";
import { defaultSecuritySettings, type SecuritySettings } from "./types";

/**
 * Server-side security settings.
 *
 * Stored as a JSON file so the login/session routes and the Admin UI share one
 * source of truth. This is a demo persistence layer: a production deployment
 * must store these in the configuration database behind RBAC.
 */
const FILE = path.join(process.cwd(), ".data", "security.json");

export async function readServerSecuritySettings(): Promise<SecuritySettings> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return { ...defaultSecuritySettings, ...(JSON.parse(raw) as Partial<SecuritySettings>) };
  } catch {
    return defaultSecuritySettings;
  }
}

export async function writeServerSecuritySettings(next: SecuritySettings) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(next, null, 2), "utf8");
}
