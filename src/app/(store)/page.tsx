import { Wall } from "@/components/Wall";
import { Landing } from "@/components/landing/Landing";
import { assetUrl, brand } from "@/lib/brand";
import { products, wallProducts } from "@/lib/products";

export default function Home() {
  return (
    <main className="relative">
      {/* The wall is the page group for the wall ⇄ product camera move; the landing below stays out of it */}
      <section id="wall" className="vt-page relative flex min-h-svh flex-col">
        {/* Brand watermark: large, centred behind the shoes, just barely there */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0 grid select-none place-items-center overflow-hidden">
          {brand.logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- logos can be SVG of any aspect ratio
            <img
              src={assetUrl(brand.logo)}
              alt=""
              className="max-h-[70svh] w-[min(70vw,70svh)] object-contain opacity-[0.045]"
            />
          ) : (
            <span className="whitespace-nowrap text-[22vw] font-bold leading-none tracking-[-0.06em] text-ink opacity-[0.04]">
              {brand.name}
            </span>
          )}
        </div>

        <div className="relative z-10 px-5 pt-20 md:px-8 md:pt-24">
          <p className="label">{brand.copy.showroomLabel}</p>
          <h1 className="mt-1 text-[13px] font-medium text-ink/80">{brand.copy.wallHeadline}</h1>
        </div>

        <div className="relative z-10 flex flex-1 items-center py-10 md:py-0">
          <Wall />
        </div>

        <footer className="label relative z-10 flex items-center justify-between px-5 pb-5 md:px-8">
          <span>© {brand.name}</span>
          <span className="scroll-cue hidden items-center gap-3 sm:flex">
            <span className="scroll-cue-line" />
            Scroll to explore
          </span>
          <span>
            {wallProducts.length} / {products.length} on display
          </span>
        </footer>
      </section>

      <Landing />
    </main>
  );
}
