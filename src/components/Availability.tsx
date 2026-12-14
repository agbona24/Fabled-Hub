// "In stock", "Only 2 left" or "Out of stock", from the real stock count. Nothing when stock is not tracked.
export function Availability({ stock, compact = false }: { stock?: number; compact?: boolean }) {
  if (stock === undefined) return null;
  const size = compact ? "text-[0.72rem]" : "text-sm";
  if (stock === 0) return <p className={`${size} font-semibold text-red-700`}>Out of stock</p>;
  return (
    <p className={`flex items-center gap-1.5 ${size} font-semibold ${stock <= 3 ? "text-amber-800" : "text-emerald-800"}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${stock <= 3 ? "bg-amber-600" : "bg-emerald-600"}`} />
      {stock <= 3 ? `Only ${stock} left` : "In stock"}
    </p>
  );
}
