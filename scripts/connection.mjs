// Connection settings shared by the website and the setup script.
export function connectionOptions(env = process.env) {
  return {
    host: env.DB_HOST,
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    charset: "utf8mb4",
    connectTimeout: 15000,
    ssl: env.DB_SSL === "true" ? { rejectUnauthorized: true, ca: env.DB_SSL_CA?.replace(/\\n/g, "\n") || undefined } : undefined,
  };
}
