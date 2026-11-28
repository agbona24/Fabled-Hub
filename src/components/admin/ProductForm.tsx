"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { categories, DEFAULT_SIZES, MAX_EXTRA_PHOTOS } from "@/lib/data";
import type { AdminProduct } from "@/lib/server/products";
import { button, field, Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

const MAX_SIDE = 1600;
// Small enough that a main photo and every extra photo fit in one upload.
const MAX_BYTES = 420_000;

// Shrinks a phone photo before upload, so pages load quickly and the database stays small.
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  for (let side = MAX_SIDE, quality = 0.85; ; side = Math.round(side * 0.85), quality = Math.max(0.7, quality - 0.05)) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob) throw new Error("Could not read photo");
    if (blob.size <= MAX_BYTES || side < 700) return new File([blob], "photo.jpg", { type: "image/jpeg" });
  }
}

export function ProductForm({ product }: { product?: AdminProduct }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const save = useAdminForm(saveProduct);
  const remove = useAdminForm(deleteProduct);
  const [photoError, setPhotoError] = useState("");
  const [preparing, setPreparing] = useState(false);
  const busy = preparing || save.pending || remove.pending;

  // Extra photos: ones already saved (some may be marked for removal) and newly chosen ones.
  const saved = product?.photos ?? [];
  const [removed, setRemoved] = useState<string[]>([]);
  const [added, setAdded] = useState<{ file: File; url: string }[]>([]);
  const room = MAX_EXTRA_PHOTOS - (saved.length - removed.filter((path) => saved.includes(path)).length) - added.length;

  const addPhotos = (files: FileList | null) => {
    const chosen = Array.from(files ?? []);
    setPhotoError(chosen.length > room ? `Only ${MAX_EXTRA_PHOTOS} extra photos are allowed. Some were not added.` : "");
    setAdded([...added, ...chosen.slice(0, Math.max(room, 0)).map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };

  // Back to the product list once saved or deleted.
  const done = save.state.done ?? remove.state.done;
  useEffect(() => {
    if (!done) return;
    form.current?.reset();
    router.push("/admin/products");
  }, [done, router]);

  const onSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPhotoError("");
    setPreparing(true);
    try {
      const main = data.get("photo");
      if (main instanceof File && main.size > 0) data.set("photo", await shrink(main));
      for (const { file } of added) data.append("morePhotos", await shrink(file));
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
      <form
        ref={form}
        onSubmit={onSubmit}
        onReset={() => {
          setAdded([]);
          setRemoved([]);
        }}
        className="flex flex-col gap-4"
      >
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

        <label className="flex items-center gap-3 text-sm font-semibold">
          {product && (
            <span className="relative h-20 w-15 shrink-0 overflow-hidden rounded-lg bg-blush">
              <Image src={product.image} alt="Current main photo" fill sizes="60px" className="object-contain" />
            </span>
          )}
          <span className="min-w-0 flex-1">
            {product ? "Replace main photo" : "Main photo"}
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required={!product} className={`mt-1 ${field} text-sm`} />
          </span>
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold">More photos (up to {MAX_EXTRA_PHOTOS}): back, side, close-up</legend>
          {(saved.length > 0 || added.length > 0) && (
            <ul className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {saved.map((path) => {
                const off = removed.includes(path);
                return (
                  <li key={path} className="flex flex-col gap-1">
                    <span className={`relative block aspect-3/4 overflow-hidden rounded-lg bg-blush ${off ? "opacity-30" : ""}`}>
                      <Image src={path} alt="Saved photo" fill sizes="140px" className="object-contain" />
                    </span>
                    {off && <input type="hidden" name="removePhoto" value={path} />}
                    <button type="button" onClick={() => setRemoved(off ? removed.filter((p) => p !== path) : [...removed, path])} className="press text-xs font-semibold text-red-700 underline">{off ? "Keep" : "Remove"}</button>
                  </li>
                );
              })}
              {added.map((photo) => (
                <li key={photo.url} className="flex flex-col gap-1">
                  {/* A preview of a file on this device, so the image optimiser is not used. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt={`New photo ${photo.file.name}`} className="aspect-3/4 w-full rounded-lg bg-blush object-contain ring-2 ring-plum" />
                  <button type="button" onClick={() => setAdded(added.filter((p) => p !== photo))} className="press text-xs font-semibold text-red-700 underline">Remove</button>
                </li>
              ))}
            </ul>
          )}
          {room > 0 && (
            <input
              type="file"
              multiple
              aria-label="Add more photos"
              data-more-photos
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                addPhotos(event.target.files);
                event.target.value = "";
              }}
              className={`${field} text-sm`}
            />
          )}
          {product && <p className="text-xs text-neutral-500">Photo changes apply when you tap Save changes.</p>}
        </fieldset>

        <label className="text-sm font-semibold">
          Video link (optional)
          <input key={product?.video} name="video" inputMode="url" autoCapitalize="none" maxLength={500} defaultValue={product?.video} placeholder="https://www.youtube.com/shorts/…" className={`mt-1 ${field}`} />
          <span className="mt-1 block text-xs font-normal text-neutral-500">Upload the video to YouTube, TikTok, Instagram or Facebook (set it to public or unlisted), then paste its link. It uses no space on your site. Shoppers swipe to it after the main photo.</span>
        </label>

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
