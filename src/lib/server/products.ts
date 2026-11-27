import "server-only";
import type { RowDataPacket } from "mysql2";
import { cacheLife, cacheTag } from "next/cache";
import { seedProducts, type Product } from "@/lib/data";
import { db, isDatabaseConfigured } from "./db";

export type AdminProduct = Product & { hidden: boolean };

type Row = RowDataPacket & {
  id: string;
  name: string;
  category: string;
  type: string | null;
  price: number | null;
  old_price: number | null;
  stock: number | null;
  sizes: string | null;
  image: string;
  full_image: string | null;
  bestseller: number;
  hidden: number;
};

function toProduct(row: Row): AdminProduct {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    type: row.type ?? undefined,
    price: row.price ?? undefined,
    oldPrice: row.old_price ?? undefined,
    stock: row.stock ?? undefined,
    sizes: row.sizes === null ? undefined : row.sizes.split(",").filter(Boolean),
    image: row.image,
    fullImage: row.full_image ?? undefined,
    bestseller: Boolean(row.bestseller),
    hidden: Boolean(row.hidden),
  };
}

// Always reads the latest rows. For the admin area.
export async function readAllProducts() {
  const [rows] = await db().query<Row[]>("SELECT * FROM fh_products ORDER BY position, created_at, id");
  return rows.map(toProduct);
}

export async function readProduct(id: string) {
  const [rows] = await db().execute<Row[]>("SELECT * FROM fh_products WHERE id = ?", [id]);
  return rows[0] ? toProduct(rows[0]) : null;
}

// What shoppers see. Cached for speed; admin changes refresh it immediately.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("minutes");

  // Without a database, the shop shows the built-in catalog.
  if (!isDatabaseConfigured()) return seedProducts;
  return (await readAllProducts()).filter((product) => !product.hidden);
}
