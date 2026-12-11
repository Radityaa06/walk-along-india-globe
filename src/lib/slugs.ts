/**
 * Creates stable, URL-safe slugs for state and city routes.
 * Keep this shared by route generation and client-side navigation.
 */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u2019\x27\x60]/g, "")
    .replace(/&/g, " and ")
    .replace(/[’'\`]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
