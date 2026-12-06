"use client";

/*
 * Scrolling loader adapted from Uiverse.io by andrew-manzyk - https://uiverse.io/andrew-manzyk/unlucky-mouse-21
 * MIT License, Copyright (c) andrew-manzyk (Andrew Manzyk)
 */

import { useEffect, useState } from "react";
import { assetUrl, brand } from "@/lib/brand";

const SEEN = "stryd-loaded";
const MIN_MS = 1600; // let the animation play at least once through
const MAX_MS = 7000; // never trap a visitor behind a slow image

const imagesReady = () =>
  Promise.all(
    [...document.images]
      .filter((img) => img.loading !== "lazy" && !img.complete)
      .map(
        (img) =>
          new Promise<void>((res) => {
            img.onload = img.onerror = () => res();
          }),
      ),
  );

/** Full-screen loading screen shown once per visit until fonts and above-the-fold images are ready. */
export function Loader() {
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");

  useEffect(() => {
    // Already seen this session: the inline script in the layout has hidden the overlay before first paint
    if (sessionStorage.getItem(SEEN)) return;
    document.body.style.overflow = "hidden";

    const loaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((res) =>
            window.addEventListener("load", () => res(), { once: true }),
          );
    const ready = Promise.all([loaded, document.fonts?.ready, imagesReady()]);
    const minimum = new Promise((res) => setTimeout(res, MIN_MS));
    const timeout = new Promise((res) => setTimeout(res, MAX_MS));

    Promise.race([Promise.all([ready, minimum]), timeout]).then(() => {
      sessionStorage.setItem(SEEN, "1");
      document.body.style.overflow = "";
      setPhase("leaving");
      setTimeout(() => setPhase("done"), 700);
    });

    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className="site-loader"
      data-leaving={phase === "leaving"}
      role="status"
      aria-label="Loading"
    >
      <div className="ld-brand">
        {brand.logo && (
          // eslint-disable-next-line @next/next/no-img-element -- logos can be SVG of any aspect ratio
          <img
            src={assetUrl(brand.logo)}
            alt=""
            className="h-24 w-auto max-w-[260px] sm:h-32 sm:max-w-[340px] object-contain"
          />
        )}
        {(brand.logoText || !brand.logo) && (
          <span className="text-[40px] sm:text-[56px] font-bold tracking-[-0.04em] text-ink">
            {brand.name}.
          </span>
        )}
      </div>

      <div className="ld-loader" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="ld-text">
            <span>Loading</span>
          </div>
        ))}
        <div className="ld-line" />
      </div>

    </div>
  );
}
