import { assetUrl, brand, brandProducts } from "./brand";
import { scaleForAspect } from "./scale";
import type { ProductData, ProductImage } from "./schema";

export type ProductView = { src: string; width: number; height: number; scale: number };

export type ProductVariant = { name: string; hex: string; views: ProductView[] };

export type Product = Omit<ProductData, "image" | "gallery" | "colors" | "colorHex"> & {
  /** Every colour of the shoe, the main colourway first. Only one entry when the shoe has a single colour. */
  variants: ProductVariant[];
  /** The wall photo (side profile) */
  image: ProductView;
  /** Every view for the product page, starting with the wall photo */
  views: ProductView[];
};

export const SIZES = brand.commerce.sizes;

const toView = (img: ProductImage, scale: number): ProductView => ({
  src: assetUrl(img.file),
  width: img.width,
  height: img.height,
  scale,
});

const aspectView = (g: ProductImage) => toView(g, scaleForAspect(g.width / g.height));

export const products: Product[] = brandProducts.map(({ image, gallery, colors, colorHex, ...p }) => {
  const main = toView(image, p.scale);
  const views = [main, ...gallery.map(aspectView)];
  return {
    ...p,
    image: main,
    views,
    variants: [
      { name: p.colorway, hex: colorHex ?? "#d9d9d9", views },
      ...colors.map((c) => ({ name: c.name, hex: c.hex, views: c.views.map(aspectView) })),
    ],
  };
});

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

/** Columns of the desktop wall grid. */
export const WALL_COLUMNS = brand.layout.columns;

/** The wall holds at most 3 rows; the full catalogue lives on the rack below. */
export const WALL_MAX = WALL_COLUMNS * 3;
export const wallProducts = products.slice(0, WALL_MAX);

export function getNeighbors(slug: string) {
  const i = products.findIndex((p) => p.slug === slug);
  const n = products.length;
  const col = i % WALL_COLUMNS;
  return {
    index: i,
    prev: products[(i - 1 + n) % n],
    next: products[(i + 1) % n],
    // Only pairs that sit beside this one on the wall are shown flanking the hero,
    // so the zoom from the wall lands on the same shoes it started from.
    hasPrevOnWall: col > 0,
    hasNextOnWall: col < WALL_COLUMNS - 1 && i + 1 < Math.min(n, WALL_MAX),
  };
}

export { formatPrice } from "./brand";

export const pad = (n: number) => String(n).padStart(2, "0");
