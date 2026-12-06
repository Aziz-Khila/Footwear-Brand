/** Turns a pasted Google Maps link (short or long) into an embeddable query: "lat,lng", or null if it can't be read. */
function fromUrl(url: string): string | null {
  const pin = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/); // the place's own pin
  if (pin) return `${pin[1]},${pin[2]}`;
  const view = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (view) return `${view[1]},${view[2]}`;
  const q = url.match(/[?&](?:q|query)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/);
  return q ? `${q[1]},${q[2]}` : null;
}

export async function mapsEmbedQuery(mapsUrl: string): Promise<string | null> {
  const url = mapsUrl.trim();
  if (!url) return null;
  const direct = fromUrl(url);
  if (direct) return direct;
  if (!/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\//.test(url)) return null;
  try {
    // Short links only reveal the place once followed
    const res = await fetch(url, { redirect: "follow", next: { revalidate: 86400 } });
    return fromUrl(res.url);
  } catch {
    return null;
  }
}
