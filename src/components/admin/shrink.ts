const MAX_SIDE = 1600;
// Small enough that a main photo and every extra photo fit in one upload.
const MAX_BYTES = 420_000;

// Shrinks a phone photo before upload, so pages load quickly and the database stays small.
export async function shrink(file: File, maxSide = MAX_SIDE) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  for (let side = maxSide, quality = 0.85; ; side = Math.round(side * 0.85), quality = Math.max(0.7, quality - 0.05)) {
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
