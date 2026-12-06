/** Landing-page copy used when a brand hasn't customised it yet (client-safe, no zod). */
export const DEFAULT_LANDING = {
  manifesto:
    "Every pair on this wall was chosen to be looked at twice. Sculpted soles, honest materials and colour that holds its own on any street.",
  featured: [] as string[],
  featuredLabel: "Featured drop",
  rackTitle: "The full rack",
  closingTitle: "Find your pair.",
};

/** Physical store / studio details. Leave `address` empty to hide the Visit section. */
export const DEFAULT_LOCATION = {
  title: "Visit the store",
  address: "",
  city: "",
  hours: "",
  phone: "",
  email: "",
  /** Optional: paste a Google Maps link for the "Get directions" button. Falls back to a search on the address. */
  mapsUrl: "",
};

export const DEFAULT_SOCIALS = {
  instagram: "",
  tiktok: "",
  x: "",
  youtube: "",
  facebook: "",
  pinterest: "",
};
