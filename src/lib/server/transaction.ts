import "server-only";
import type { PoolConnection } from "mysql2/promise";
import { db } from "./db";

// Runs several changes together: either all are saved or none are.
export async function transaction<T>(work: (connection: PoolConnection) => Promise<T>) {
  const connection = await db().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Deletes uploaded photos that no product or saved order still shows.
export async function removeUnusedImages(connection: PoolConnection, paths: (string | null | undefined)[]) {
  for (const path of paths) {
    if (!path?.startsWith("/media/")) continue;
    await connection.execute(
      `DELETE FROM fh_images WHERE id = ?
         AND NOT EXISTS (SELECT 1 FROM fh_products WHERE image = ? OR full_image = ? OR INSTR(photos, ?) > 0)
         AND NOT EXISTS (SELECT 1 FROM fh_order_items WHERE image = ?)`,
      [path.slice("/media/".length), path, path, path, path],
    );
  }
}
