import "server-only";
import type { RowDataPacket } from "mysql2";
import { cacheLife, cacheTag } from "next/cache";
import { defaultSettings, type ShopSettings } from "@/lib/settings";
import { db, isDatabaseConfigured } from "./db";

// Always reads the latest values. For the admin area.
export async function readSettings(): Promise<ShopSettings> {
  const [rows] = await db().query<(RowDataPacket & { name: string; value: string })[]>("SELECT name, value FROM fh_settings");
  const saved = Object.fromEntries(rows.filter((r) => r.name in defaultSettings).map((r) => [r.name, r.value]));
  return { ...defaultSettings, ...saved };
}

// What shoppers see. Cached for speed; saving in the admin refreshes it immediately.
export async function getSettings(): Promise<ShopSettings> {
  "use cache";
  cacheTag("settings");
  cacheLife("minutes");

  if (!isDatabaseConfigured()) return defaultSettings;
  // The shop must still open if the settings cannot be read.
  return readSettings().catch((error) => {
    console.error(error);
    return defaultSettings;
  });
}
