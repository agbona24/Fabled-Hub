// "In stock", "Only 2 left" or "Out of stock". Nothing when stock is not tracked.
export function Availability({ stock }: { stock?: number }) {
  if (stock === undefined) return null;
  if (stock === 0) return <p className="text-sm font-bold text-red-600">Out of stock</p>;
  return <p className={`text-sm font-semibold ${stock <= 3 ? "text-amber-700" : "text-green-700"}`}>{stock <= 3 ? `Only ${stock} left` : "In stock"}</p>;
}
