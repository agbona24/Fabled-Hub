import Link from "next/link";

export function EmptyState({ Icon, title, text }: { Icon: React.ComponentType<{ className?: string }>; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <span className="pop grid size-24 place-items-center rounded-full bg-blush text-plum">
        <Icon className="size-11" />
      </span>
      <h2 className="text-xl font-bold text-plum">{title}</h2>
      <p className="max-w-xs text-neutral-600">{text}</p>
      <Link href="/shop" transitionTypes={["nav-back"]} className="press mt-2 rounded-full bg-plum px-8 py-3 font-semibold text-white">Start Shopping</Link>
    </div>
  );
}
