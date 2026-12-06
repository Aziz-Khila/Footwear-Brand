"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { brand } from "@/lib/brand";
import { useCart } from "@/lib/cart";
import { SIZES, formatPrice, pad, type Product } from "@/lib/products";
import { Price } from "@/components/Price";
import { ColorSwatches } from "@/components/ColorSwatches";

const ease = [0.2, 0.8, 0.2, 1] as const;

/** Quick-look dialog for a pair on the rack: gallery, details, sizes, and browsing between pairs. */
export function RackModal({
  products,
  slug,
  onSelect,
  onClose,
}: {
  products: Product[];
  slug: string | null;
  onSelect: (slug: string) => void;
  onClose: () => void;
}) {
  // Only ever opened by a click, so document exists by the time a pair is chosen.
  if (typeof document === "undefined") return null;
  const index = products.findIndex((p) => p.slug === slug);
  return createPortal(
    <AnimatePresence>
      {index >= 0 && <Dialog key="dialog" products={products} index={index} onSelect={onSelect} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}

function Dialog({
  products,
  index,
  onSelect,
  onClose,
}: {
  products: Product[];
  index: number;
  onSelect: (slug: string) => void;
  onClose: () => void;
}) {
  const product = products[index];
  const add = useCart((s) => s.add);
  const [view, setView] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);
  const [colorIndex, setColorIndex] = useState(0);
  const variant = product.variants[colorIndex] ?? product.variants[0];
  const views = variant.views;
  const current = views[Math.min(view, views.length - 1)];
  const n = products.length;

  const goProduct = (step: number) => {
    setView(0);
    setColorIndex(0);
    setSize(null);
    setNudge(false);
    onSelect(products[(index + step + n) % n].slug);
  };

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") setView((i) => (i + 1) % views.length);
      else if (e.key === "ArrowLeft") setView((i) => (i - 1 + views.length) % views.length);
      else if (e.key === "ArrowDown") goProduct(1);
      else if (e.key === "ArrowUp") goProduct(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const available = SIZES.filter((s) => !product.soldOut.includes(s)).length;
  const lowStock = available > 0 && available <= 3;

  const addToBag = () => {
    if (!size) return setNudge(true);
    add(product.slug, size, product.variants.length > 1 ? variant.name : undefined);
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/75 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <div className="grid min-h-full place-items-center p-3 md:p-8">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.98 }}
          transition={{ duration: 0.35, ease }}
          className="panel-solid relative grid w-full max-w-[1080px] overflow-hidden rounded-3xl md:h-[min(680px,calc(100svh-4rem))] md:grid-cols-[1.25fr_1fr]"
        >
          {/* Top bar */}
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 md:p-4">
            <div className="label flex items-center gap-2 rounded-full bg-black/30 py-1 pl-1 pr-3 backdrop-blur">
              <button
                type="button"
                aria-label="Previous pair"
                onClick={() => goProduct(-1)}
                className="grid size-7 place-items-center rounded-full bg-white/10 hover:bg-white/20 hover:text-ink"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label="Next pair"
                onClick={() => goProduct(1)}
                className="grid size-7 place-items-center rounded-full bg-white/10 hover:bg-white/20 hover:text-ink"
              >
                ↓
              </button>
              <span className="tabular-nums text-ink">
                {pad(index + 1)} / {pad(n)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-9 place-items-center rounded-full bg-black/30 text-ink backdrop-blur transition-colors hover:bg-white/20"
            >
              ✕
            </button>
          </div>

          {/* Gallery */}
          <div className="flex min-h-0 flex-col bg-[radial-gradient(ellipse_at_50%_60%,rgba(255,255,255,0.08),transparent_70%)] p-4 pt-16 md:p-6 md:pt-16">
            <div
              className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl md:aspect-auto md:min-h-0 md:flex-1"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={current.src}
                  className="size-full"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <Image
                    src={current.src}
                    alt={`${product.name} — view ${view + 1}`}
                    width={current.width}
                    height={current.height}
                    sizes="(min-width: 768px) 600px, 90vw"
                    priority
                    className="size-full object-contain"
                  />
                </motion.div>
              </AnimatePresence>

              {views.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous view"
                    onClick={() => setView((view - 1 + views.length) % views.length)}
                    className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/30 backdrop-blur hover:bg-white/20"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Next view"
                    onClick={() => setView((view + 1) % views.length)}
                    className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/30 backdrop-blur hover:bg-white/20"
                  >
                    →
                  </button>
                  <span className="label absolute bottom-2 left-3 rounded-full bg-black/30 px-2.5 py-1 backdrop-blur">
                    {view + 1} / {views.length}
                  </span>
                </>
              )}
            </div>

            {views.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
                {views.map((v, i) => (
                  <button
                    key={v.src}
                    type="button"
                    onClick={() => setView(i)}
                    aria-label={`View ${i + 1}`}
                    aria-pressed={i === view}
                    className={`grid size-16 shrink-0 place-items-center rounded-xl border p-1.5 transition-colors md:size-[72px] ${
                      i === view ? "border-ember bg-white/[0.08]" : "border-white/[0.08] bg-white/[0.03] hover:border-white/25"
                    }`}
                  >
                    <Image src={v.src} alt="" width={v.width} height={v.height} sizes="72px" className="max-h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info — re-keyed so it animates in when browsing between pairs */}
          <motion.div
            key={product.slug}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease }}
            className="flex min-h-0 flex-col border-t border-white/10 p-5 md:overflow-y-auto md:border-l md:border-t-0 md:p-7 md:pt-16"
          >
            <p className="label">
              {brand.name} / {product.line}
            </p>
            <h3 className="mt-2 text-balance text-[clamp(1.6rem,2.6vw,2.5rem)] font-semibold uppercase leading-[0.95] tracking-[-0.04em] text-ink">
              {product.name}
            </h3>
            <p className="label mt-2">{variant.name}</p>
            {product.variants.length > 1 && (
              <div className="mt-3">
                <ColorSwatches
                  variants={product.variants}
                  value={colorIndex}
                  onChange={(i) => {
                    setColorIndex(i);
                    setView(0);
                  }}
                />
              </div>
            )}

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-[26px] font-semibold tracking-[-0.03em] text-ink"><Price value={product.price} /></span>
              {lowStock && <span className="label text-ember">Only {available} sizes left</span>}
              {available === 0 && <span className="label text-ember">Sold out</span>}
            </div>

            <p className="mt-4 text-[13px] leading-relaxed text-mute">{product.description}</p>

            {product.details.length > 0 && (
              <ul className="mt-4 grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
                {product.details.map((d) => (
                  <li key={d} className="label flex items-start gap-2">
                    <span className="mt-[5px] size-1 shrink-0 rounded-full bg-ember" />
                    {d}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 h-px bg-white/10" />

            <div className="label mt-5 flex justify-between">
              <span>Size — {brand.commerce.sizeSystem}</span>
              <span className={size ? "text-ink" : nudge ? "text-ember" : ""}>
                {size ?? (nudge ? "Pick a size first" : "Select")}
              </span>
            </div>
            <motion.div
              key={`${product.slug}-${nudge}`}
              animate={nudge ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
              transition={{ duration: 0.4 }}
              className="mt-3 grid grid-cols-5 gap-1.5"
            >
              {SIZES.map((s) => {
                const out = product.soldOut.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={out}
                    onClick={() => setSize(s)}
                    className={`h-9 rounded-full text-[12px] font-medium tabular-nums transition-all ${
                      size === s
                        ? "bg-ink text-[#2b2a2d]"
                        : out
                          ? "cursor-not-allowed text-mute/40 line-through"
                          : "bg-white/[0.06] text-ink hover:bg-white/15"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </motion.div>

            <button type="button" onClick={addToBag} disabled={available === 0} className="pill group mt-5 disabled:opacity-40">
              <span className="pl-5 text-[13px] font-semibold tracking-[-0.01em]">
                {size ? `Add to bag — ${brand.commerce.sizeSystem} ${size}` : "Add to bag"}
              </span>
              <span className="pill-knob">+</span>
            </button>

            <p className="label mt-4">
              Free shipping over {formatPrice(brand.commerce.freeShippingThreshold)} · 30-day returns
            </p>
            <Link href={`/p/${product.slug}`} onClick={onClose} className="label mt-3 w-fit underline-offset-4 transition-colors hover:text-ink hover:underline">
              Open full product page →
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
