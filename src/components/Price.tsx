type Props = { price?: number; oldPrice?: number; format: (amount: number) => string };

export function Price({ price, oldPrice, format }: Props) {
  if (!price) return <span className="font-semibold text-plum">Price on request</span>;
  const discount = oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0;
  return (
    <span className="flex flex-wrap items-center gap-x-2">
      <span className="font-bold">{format(price)}</span>
      {oldPrice && discount > 0 && (
        <>
          <s className="text-xs text-neutral-500">{format(oldPrice)}</s>
          <span className="rounded-md bg-rose px-1.5 py-0.5 text-xs font-medium text-plum">-{discount}%</span>
        </>
      )}
    </span>
  );
}
