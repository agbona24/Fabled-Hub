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
    ["fh_products", "stock", "INT UNSIGNED NULL AFTER old_price"],
    ["fh_products", "photos", "TEXT NULL AFTER full_image"],
    ["fh_products", "video", "VARCHAR(500) NULL AFTER photos"],
    ["fh_products", "description", "TEXT NULL AFTER video"],
    ["fh_orders", "delivery_fee", "INT UNSIGNED NULL AFTER total"],
    ["fh_orders", "paid", "TINYINT(1) NOT NULL DEFAULT 0 AFTER delivery_fee"],
    ["fh_orders", "note", "VARCHAR(1000) NOT NULL DEFAULT '' AFTER paid"],
  ];
  for (const [table, column, definition] of added) {
    const [found] = await db.query(`SHOW COLUMNS FROM ${table} LIKE '${column}'`);
    if (found.length === 0) await db.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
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
