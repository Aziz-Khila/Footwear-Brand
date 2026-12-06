import { formatPriceParts } from "@/lib/brand";

/** Price with a larger amount and a smaller currency symbol/code in the accent colour. */
export function Price({ value }: { value: number }) {
  return (
    <>
      {formatPriceParts(value).map((part, i) =>
        part.type === "currency" ? (
          <span key={i} className="text-[0.62em] text-ember">
            {part.value}
          </span>
        ) : (
          <span key={i}>{part.value}</span>
        ),
      )}
    </>
  );
}
