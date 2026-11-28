// Creates the shop tables and, if there are no products yet, copies in the current catalog.
// Run with: npm run db:setup
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";
import { seedProducts } from "../src/lib/data.ts";
import { connectionOptions } from "./connection.mjs";

const missing = ["DB_HOST", "DB_USER", "DB_NAME"].filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Fill in ${missing.join(", ")} in .env.local first.`);
  process.exit(1);
}

let db;
try {
  db = await mysql.createConnection({ ...connectionOptions(), multipleStatements: true });
  await db.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
  // Adds columns introduced after a database was first set up.
  const added = [
    ["stock", "INT UNSIGNED NULL AFTER old_price"],
    ["photos", "TEXT NULL AFTER full_image"],
    ["video", "VARCHAR(500) NULL AFTER photos"],
  ];
  for (const [column, definition] of added) {
    const [found] = await db.query(`SHOW COLUMNS FROM fh_products LIKE '${column}'`);
    if (found.length === 0) await db.query(`ALTER TABLE fh_products ADD COLUMN ${column} ${definition}`);
  }
  console.log("Tables are ready.");

  const [[{ total }]] = await db.query("SELECT COUNT(*) AS total FROM fh_products");
  if (total > 0) {
    console.log(`${total} products already saved. Nothing was changed.`);
  } else {
    const rows = seedProducts.map((p, i) => [p.id, p.name, p.category, p.type ?? null, p.price ?? null, p.oldPrice ?? null, p.sizes?.join(",") ?? null, p.image, p.fullImage ?? null, p.bestseller ? 1 : 0, i]);
    await db.query("INSERT INTO fh_products (id, name, category, type, price, old_price, sizes, image, full_image, bestseller, position) VALUES ?", [rows]);
    console.log(`Added ${rows.length} products. Their prices are placeholders: update them in /admin.`);
  }
} catch (error) {
  console.error(`Database error: ${error.code ?? ""} ${error.message}`);
  process.exitCode = 1;
} finally {
  await db?.end();
}
