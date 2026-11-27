"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { categories, DEFAULT_SIZES } from "@/lib/data";
import type { AdminProduct } from "@/lib/server/products";
import { button, field, Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

const MAX_SIDE = 1600;

// Shrinks a phone photo before upload, so pages load quickly and the database stays small.
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Could not read photo");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export function ProductForm({ product }: { product?: AdminProduct }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const save = useAdminForm(saveProduct);
  const remove = useAdminForm(deleteProduct);
  const [photoError, setPhotoError] = useState("");
  const [preparing, setPreparing] = useState(false);
  const busy = preparing || save.pending || remove.pending;

  // Back to the product list once saved or deleted.
  const done = save.state.done ?? remove.state.done;
  useEffect(() => {
    if (!done) return;
    form.current?.reset();
    router.push("/admin");
  }, [done, router]);

  const onSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPhotoError("");
    setPreparing(true);
    try {
      for (const name of ["photo", "backPhoto"]) {
        const file = data.get(name);
        if (file instanceof File && file.size > 0) data.set(name, await shrink(file));
      }
      save.submit(data);
    } catch {
      setPhotoError("Could not read that photo. Choose a JPG or PNG.");
    } finally {
      setPreparing(false);
    }
  };

  const selected = product ? [product.category, product.type].filter(Boolean).join("/") : "";

  return (
    <>
      <form ref={form} onSubmit={onSubmit} className="flex flex-col gap-4">
        <input type="hidden" name="id" value={product?.id ?? ""} />
        <label className="text-sm font-semibold">
          Product name
          <input name="name" required maxLength={150} defaultValue={product?.name} className={`mt-1 ${field}`} />
        </label>
        <label className="text-sm font-semibold">
          Category
          <select name="category" required defaultValue={selected} className={`mt-1 ${field}`}>
            <option value="" disabled>Choose a category</option>
            {categories.map((c) => (
              c.types ? (
                <optgroup key={c.id} label={c.name}>
                  <option value={c.id}>{c.name} (general)</option>
                  {c.types.map((t) => <option key={t.id} value={`${c.id}/${t.id}`}>{t.name}</option>)}
                </optgroup>
              ) : (
                <option key={c.id} value={c.id}>{c.name}</option>
              )
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">
            Price (₦)
            <input name="price" inputMode="numeric" defaultValue={product?.price} placeholder="18500" className={`mt-1 ${field}`} />
          </label>
          <label className="text-sm font-semibold">
            Old price (₦, optional)
            <input name="oldPrice" inputMode="numeric" defaultValue={product?.oldPrice} className={`mt-1 ${field}`} />
          </label>
        </div>
        <label className="text-sm font-semibold">
          Stock (number available)
          <input key={product?.stock} name="stock" inputMode="numeric" defaultValue={product?.stock} placeholder="Leave empty if you don't track it. 0 = out of stock" className={`mt-1 ${field}`} />
        </label>
        <input type="hidden" name="stockWas" value={product?.stock ?? ""} />
        <label className="text-sm font-semibold">
          Sizes, separated by commas
          <input name="sizes" defaultValue={product?.sizes?.join(", ")} placeholder={`Leave empty for ${DEFAULT_SIZES.join(", ")}`} className={`mt-1 ${field}`} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="noSizes" defaultChecked={product?.sizes?.length === 0} className="size-5 accent-plum" />
          This item has no sizes
        </label>

        {[
          { name: "photo", label: product ? "Replace main photo" : "Main photo", current: product?.image, required: !product },
          { name: "backPhoto", label: "Second photo, e.g. back view (optional)", current: product?.fullImage, required: false },
        ].map((photo) => (
          <label key={photo.name} className="flex items-center gap-3 text-sm font-semibold">
            {photo.current && (
              <span className="relative h-20 w-15 shrink-0 overflow-hidden rounded-lg bg-blush">
                <Image src={photo.current} alt="Current photo" fill sizes="60px" className="object-contain" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              {photo.label}
              <input type="file" name={photo.name} accept="image/jpeg,image/png,image/webp" required={photo.required} className={`mt-1 ${field} text-sm`} />
            </span>
          </label>
        ))}
        {product?.fullImage && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="removeBackPhoto" className="size-5 accent-plum" />
            Remove the second photo
          </label>
        )}

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="bestseller" defaultChecked={product?.bestseller} className="size-5 accent-plum" />
          Show under Bestsellers
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="hidden" defaultChecked={product?.hidden} className="size-5 accent-plum" />
          Hide from the shop completely
        </label>

        {photoError && <Status state={{ error: photoError }} />}
        <Status state={save.state} />
        <button type="submit" disabled={busy} className={button}>{busy ? "Saving…" : product ? "Save changes" : "Add product"}</button>
      </form>

      {product && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (window.confirm(`Delete "${product.name}" permanently?`)) remove.submit(new FormData(event.currentTarget));
          }}
          className="mt-8 flex flex-col gap-3 border-t border-blush pt-4"
        >
          <input type="hidden" name="id" value={product.id} />
          <Status state={remove.state} />
          <button type="submit" disabled={busy} className="press self-start rounded-full border border-red-600 px-5 py-2 text-sm font-semibold text-red-700">Delete product</button>
        </form>
      )}
    </>
  );
}
