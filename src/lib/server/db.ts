import "server-only";
import mysql, { type Pool } from "mysql2/promise";
import { connectionOptions } from "../../../scripts/connection.mjs";

export function isDatabaseConfigured() {
  return Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
}

// One shared pool, reused across hot reloads in development.
const shared = globalThis as unknown as { fhPool?: Pool };

export function db() {
  shared.fhPool ??= mysql.createPool({ ...connectionOptions(), connectionLimit: 5, maxIdle: 2, idleTimeout: 30000 });
  return shared.fhPool;
}
