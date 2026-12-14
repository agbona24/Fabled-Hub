import "server-only";
import type { RowDataPacket } from "mysql2";
import { cacheLife, cacheTag } from "next/cache";
import { db, isDatabaseConfigured } from "./db";

// Product ids ordered most often in the last 90 days, from real orders (cancelled ones
// are left out). Empty without a database, so the home page simply hides "Most Loved".
export async function getMostOrdered(limit = 8): Promise<string[]> {
  "use cache";
  cacheTag("orders");
  cacheLife("hours");

  if (!isDatabaseConfigured()) return [];
  try {
    const [rows] = await db().query<(RowDataPacket & { product_id: string })[]>(
      `SELECT i.product_id, SUM(i.quantity) AS ordered
         FROM fh_order_items i JOIN fh_orders o ON o.id = i.order_id
        WHERE o.status <> 'cancelled' AND o.created_at > NOW() - INTERVAL 90 DAY
        GROUP BY i.product_id
        ORDER BY ordered DESC, MAX(o.created_at) DESC
        LIMIT ${Math.trunc(limit)}`,
    );
    return rows.map((row) => row.product_id);
  } catch {
    // A missing table or connection problem should never break the home page.
    return [];
  }
}
