"use server";

import { galleryFor, MAX_EXTRA_PHOTOS } from "@/lib/data";
import type { ResultSetHeader } from "mysql2/promise";
import { refresh, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/server/auth";
import { checkOldPrice, FormError, parseImage, parseImages, parseOrderDetails, parsePrice, parseProduct, parseSettings, parseStock, slugify, text } from "@/lib/server/forms";
import { changeOrderStatus, OrderError, removeOrder, updateOrderDetails } from "@/lib/server/orders";
import { clearAttempts, countAttempt, isLimited, tooMany } from "@/lib/server/rate-limit";
import { db } from "@/lib/server/db";
import { readAllProducts, readProduct } from "@/lib/server/products";
import { removeUnusedImages, transaction } from "@/lib/server/transaction";
import type { OrderStatus } from "@/lib/orders";
import { categories } from "@/lib/data";
import { AiError, isAiConfigured, writeProductCopy } from "@/lib/server/ai";

export type ActionState = { error?: string; message?: string; done?: number; copy?: { name: string; description: string } };

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  // Slows down password guessing: five wrong tries per visitor every 15 minutes.
  const key = `login:${(await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local"}`;
  if (isLimited(key, 5)) return { error: "Too many attempts. Try again in 15 minutes." };

  if (!checkPassword(String(form.get("password") ?? ""))) {
    countAttempt(key);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "Wrong password." };
  }
  clearAttempts(key);
  await startSession();
  // Returns to the admin page that was asked for, such as an order link from WhatsApp.
  const next = text(form, "next");
  redirect(/^\/admin(\/[a-z0-9-]+)*$/.test(next) ? next : "/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

function failure(error: unknown): ActionState {
  if (error instanceof FormError || error instanceof OrderError || error instanceof AiError) return { error: error.message };
  console.error(error);
  return { error: "Could not save. Check the database connection and try again." };
}

// Makes the shop show the change straight away.
function publish() {
  updateTag("products");
  refresh();
}

// Bulk save from the product list.
export async function savePrices(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const changes: { sql: string; values: (number | string | null)[] }[] = [];
    for (const product of await readAllProducts()) {
      if (!form.has(`price:${product.id}`)) continue;
      const price = parsePrice(text(form, `price:${product.id}`), product.name);
      const oldPrice = parsePrice(text(form, `old:${product.id}`), product.name);
      // Stock is written only if the box was edited, so a sale confirmed meanwhile is not undone.
      const stockEdited = text(form, `stock:${product.id}`) !== text(form, `stockWas:${product.id}`);
      const stock = stockEdited ? parseStock(text(form, `stock:${product.id}`), product.name) : null;
      const priceEdited = price !== (product.price ?? null) || oldPrice !== (product.oldPrice ?? null);
      if (!priceEdited && !stockEdited) continue;
      if (priceEdited) checkOldPrice(price, oldPrice, product.name);
      changes.push({
        sql: `UPDATE fh_products SET price = ?, old_price = ?${stockEdited ? ", stock = ?" : ""} WHERE id = ?`,
        values: [price, oldPrice, ...(stockEdited ? [stock] : []), product.id],
      });
    }
    if (changes.length === 0) return { message: "Nothing changed.", done: Date.now() };
    await transaction(async (connection) => {
      for (const change of changes) await connection.execute(change.sql, change.values);
    });
    publish();
    return { message: `Saved changes to ${changes.length} product${changes.length === 1 ? "" : "s"}.`, done: Date.now() };
  } catch (error) {
    return failure(error);
  }
}

// Creates a product when "id" is empty, otherwise updates that product.
export async function saveProduct(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const id = text(form, "id");
    const fields = parseProduct(form);
    const photo = await parseImage(form, "photo");
    const morePhotos = await parseImages(form, "morePhotos");
    const existing = id ? await readProduct(id) : null;
    const stockEdited = !existing || text(form, "stock") !== text(form, "stockWas");
    const stock = stockEdited ? parseStock(text(form, "stock"), "Stock") : (existing.stock ?? null);
    if (id && !existing) throw new FormError("This product no longer exists.");
    if (!existing && !photo) throw new FormError("Add a main photo for the new product.");

    const image = photo ? `/media/${photo.id}` : existing!.image;
    const removed = new Set(form.getAll("removePhoto").map(String));
    const kept = (existing?.photos ?? []).filter((path) => !removed.has(path) && path !== image);
    const extras = [...kept, ...morePhotos.map((upload) => `/media/${upload.id}`)];
    if (extras.length > MAX_EXTRA_PHOTOS) throw new FormError(`A product can have ${MAX_EXTRA_PHOTOS} extra photos. Remove some first.`);
    const values = [fields.name, fields.category, fields.type, fields.price, fields.oldPrice, fields.sizes, image, extras.join("\n"), fields.bestseller, fields.hidden, fields.video, fields.description];

    await transaction(async (connection) => {
      for (const upload of [photo, ...morePhotos]) {
        if (upload) await connection.execute("INSERT INTO fh_images (id, mime, data) VALUES (?, ?, ?)", [upload.id, upload.mime, upload.data]);
      }
      if (existing) {
        await connection.execute("UPDATE fh_products SET name=?, category=?, type=?, price=?, old_price=?, sizes=?, image=?, photos=?, full_image=NULL, bestseller=?, hidden=?, video=?, description=? WHERE id=?", [...values, id]);
        if (stockEdited) await connection.execute("UPDATE fh_products SET stock = ? WHERE id = ?", [stock, id]);
      } else {
        const base = slugify(fields.name);
        // Adds -2, -3… if another product already uses the name.
        for (let n = 1; ; n++) {
          const newId = n === 1 ? base : `${base}-${n}`;
          const [result] = await connection.execute<ResultSetHeader>(
            "INSERT IGNORE INTO fh_products (id, name, category, type, price, old_price, sizes, image, photos, bestseller, hidden, video, description, stock, position) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,0)",
            [newId, ...values, stock],
          );
          if (result.affectedRows === 1) break;
          if (n >= 50) throw new FormError("Too many products share this name. Choose another.");
        }
      }
      if (existing) await removeUnusedImages(connection, galleryFor(existing));
    });

    publish();
    return { message: existing ? "Product saved." : "Product added.", done: Date.now() };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteProduct(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const existing = await readProduct(text(form, "id"));
    if (existing) {
      await transaction(async (connection) => {
        await connection.execute("DELETE FROM fh_products WHERE id = ?", [existing.id]);
        await removeUnusedImages(connection, galleryFor(existing));
      });
      publish();
    }
    return { message: "Product deleted.", done: Date.now() };
  } catch (error) {
    return failure(error);
  }
}

export async function setOrderStatus(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await changeOrderStatus(Number(form.get("id")), text(form, "status") as OrderStatus);
    publish(); // stock may have changed
    return { message: "Order updated.", done: Date.now() };
  } catch (error) {
    return failure(error);
  }
}

export async function saveOrderDetails(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await updateOrderDetails(Number(form.get("id")), parseOrderDetails(form));
    refresh();
    return { message: "Saved.", done: Date.now() };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteOrder(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await removeOrder(Number(form.get("id")));
    refresh();
    return { message: "Order deleted.", done: Date.now() };
  } catch (error) {
    return failure(error);
  }
}

export async function setVisibility(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const hidden = text(form, "hidden") === "1";
    await db().execute("UPDATE fh_products SET hidden = ? WHERE id = ?", [hidden ? 1 : 0, text(form, "id")]);
    publish();
    return { message: hidden ? "Hidden from the shop." : "Showing in the shop.", done: Date.now() };
  } catch (error) {
    return failure(error);
  }
}

export async function saveSettings(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const values = Object.entries(parseSettings(form));
    await db().query("INSERT INTO fh_settings (name, value) VALUES ? ON DUPLICATE KEY UPDATE value = VALUES(value)", [values]);
    updateTag("settings");
    refresh();
    return { message: "Settings saved.", done: Date.now() };
  } catch (error) {
    return failure(error);
  }
}

export async function writeCopy(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    if (!isAiConfigured()) return { error: "Add OPENAI_API_KEY to use this." };
    // Guards against accidental repeated charges.
    if (tooMany("ai-copy", 40)) return { error: "That is a lot of drafts. Try again in a few minutes." };
    const photo = await parseImage(form, "photo");
    if (!photo) throw new FormError("Choose the main photo first.");
    const [categoryId, typeId] = text(form, "category").split("/");
    const category = categories.find((c) => c.id === categoryId);
    const type = category?.types?.find((t) => t.id === typeId);
    const copy = await writeProductCopy({
      photo,
      category: [category?.name, type?.name].filter(Boolean).join(", "),
      name: text(form, "name").slice(0, 150),
      notes: text(form, "description").slice(0, 2000),
    });
    return { message: "Draft ready. Check every detail, then save the product.", copy };
  } catch (error) {
    return failure(error);
  }
}
