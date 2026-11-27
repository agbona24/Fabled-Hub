type Props = { label: string; sizes: string[]; value: string; onChange: (size: string) => void };

export function SizePicker({ label, sizes, value, onChange }: Props) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {sizes.map((size) => (
        <button
          key={size}
          type="button"
          aria-pressed={value === size}
          onClick={() => onChange(size)}
          className={`press h-10 min-w-10 rounded-full border px-3 text-sm font-semibold ${value === size ? "border-plum bg-plum text-white" : "border-rose bg-white text-plum"}`}
        >
          {size}
        </button>
      ))}
    </div>
  );
}
