import { brand } from "@/lib/brand";
import { socialLinks } from "@/lib/socials";
import { mapsEmbedQuery } from "@/lib/maps";

const icons = {
  pin: <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-8.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 2" />,
  phone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  ),
  mail: <path d="M4 6h16v12H4V6Zm0 0 8 7 8-7" />,
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.8" cy="7.2" r="0.6" fill="currentColor" />
    </>
  ),
  tiktok: <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.3 2.6 2 4.2 5 4.4" />,
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5c0-.3.2-.5.5-.5H14Z" />,
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {icons[name]}
    </svg>
  );
}

function Row({ icon, label, children }: { icon: keyof typeof icons; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 py-5 first:pt-0 last:pb-0">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.06] text-ember">
        <Icon name={icon} />
      </span>
      <div className="min-w-0">
        <dt className="label mb-1">{label}</dt>
        <dd className="text-[14.5px] leading-relaxed text-ink">{children}</dd>
      </div>
    </div>
  );
}

/** The brand's physical location: address, hours, contact, socials and an embedded map. Hidden without an address. */
export async function Visit({ index }: { index: string }) {
  const { title, address, city, hours, phone, email, mapsUrl } = brand.location;
  if (!address.trim()) return null;
  const query = encodeURIComponent([address, city].filter(Boolean).join(", "));
  const embedQuery = (await mapsEmbedQuery(mapsUrl)) ?? query;
  const directions = mapsUrl.trim() || `https://www.google.com/maps/search/?api=1&query=${query}`;
  const social = socialLinks(brand.socials).filter((s) => s.id === "instagram" || s.id === "tiktok" || s.id === "facebook");

  return (
    <section id="visit" className="px-5 py-[14vh] md:px-8">
      <div className="mx-auto max-w-[1280px]">
        <p className="label">
          <span className="text-ember">{index}</span>&nbsp;&nbsp;Find us
        </p>
        <h2 className="mt-3 text-[clamp(2rem,4.4vw,4rem)] font-semibold uppercase leading-[0.9] tracking-[-0.045em] text-ink">
          {title}
        </h2>

        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-6">
          {/* Info card */}
          <div className="panel flex flex-col rounded-3xl p-6 md:p-8">
            <dl className="divide-y divide-white/10">
              <Row icon="pin" label="Address">
                {address}
                {city && (
                  <>
                    <br />
                    <span className="text-mute">{city}</span>
                  </>
                )}
              </Row>
              {hours.trim() && (
                <Row icon="clock" label="Opening hours">
                  <span className="whitespace-pre-line">{hours}</span>
                </Row>
              )}
              {phone && (
                <Row icon="phone" label="Phone">
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="transition-colors hover:text-ember">
                    {phone}
                  </a>
                </Row>
              )}
              {email && (
                <Row icon="mail" label="Email">
                  <a href={`mailto:${email}`} className="break-all transition-colors hover:text-ember">
                    {email}
                  </a>
                </Row>
              )}
            </dl>

            {social.length > 0 && (
              <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-2 border-t border-white/10 pt-6">
                {social.map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-11 items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 text-[13px] font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10"
                  >
                    <Icon name={s.id as "instagram" | "tiktok" | "facebook"} />
                    {s.label}
                  </a>
                ))}
              </div>
            )}

            <div className="mt-auto grid gap-2.5 pt-8 sm:grid-cols-2">
              <a href={directions} target="_blank" rel="noopener noreferrer" className="pill group">
                <span className="pl-5 text-[13px] font-semibold tracking-[-0.01em]">Get directions</span>
                <span className="pill-knob transition-transform duration-300 group-hover:rotate-45">↗</span>
              </a>
              {phone && (
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="flex h-[46px] items-center justify-center gap-2 rounded-full border border-white/20 text-[13px] font-semibold text-ink transition-colors hover:border-white/50 hover:bg-white/10"
                >
                  <Icon name="phone" />
                  Call us
                </a>
              )}
            </div>
          </div>

          {/* Map card */}
          <div className="panel relative min-h-[320px] overflow-hidden rounded-3xl md:min-h-[520px]">
            <iframe
              title={`Map of ${brand.name}`}
              src={`https://maps.google.com/maps?q=${embedQuery}&z=17&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 size-full border-0 [filter:invert(0.9)_hue-rotate(180deg)_saturate(0.7)_brightness(0.95)]"
            />
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-black/55 p-3.5 backdrop-blur-md md:inset-x-auto md:bottom-4 md:left-4 md:max-w-[320px]">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ember text-white">
                <Icon name="pin" />
              </span>
              <p className="min-w-0 text-[13px] leading-snug text-ink">
                <span className="font-semibold">{brand.name}</span>
                <br />
                <span className="text-mute">
                  {address}
                  {city ? `, ${city}` : ""}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
