import type { ProductVariant } from "@/lib/products";

/** Colour picker for shoes that come in more than one colour. Renders nothing for a single colour. */
export function ColorSwatches({
  variants,
  value,
  onChange,
}: {
  variants: ProductVariant[];
  value: number;
  onChange: (index: number) => void;
}) {
  if (variants.length < 2) return null;
  return (
    <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-2">
      {variants.map((v, i) => (
        <button
          key={`${v.name}-${i}`}
          type="button"
          role="radio"
          aria-checked={i === value}
          aria-label={v.name}
          title={v.name}
          onClick={() => onChange(i)}
          className={`grid size-8 place-items-center rounded-full border transition-colors ${
            i === value ? "border-ember" : "border-white/15 hover:border-white/40"
          }`}
        >
          <span className="size-5 rounded-full border border-black/30" style={{ background: v.hex }} />
        </button>
      ))}
    </div>
  );
}
