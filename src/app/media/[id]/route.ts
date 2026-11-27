import type { RowDataPacket } from "mysql2";
import { db, isDatabaseConfigured } from "@/lib/server/db";

// Serves product photos stored in the database. A new upload gets a new address,
// so browsers can keep each one for a year.
export async function GET(_: Request, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{32}$/.test(id) || !isDatabaseConfigured()) return new Response("Not found", { status: 404 });

  const [rows] = await db().execute<(RowDataPacket & { mime: string; data: Buffer })[]>("SELECT mime, data FROM fh_images WHERE id = ?", [id]);
  if (!rows[0]) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(rows[0].data), {
    headers: {
      "Content-Type": rows[0].mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
