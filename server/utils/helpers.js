// makes user text safe to use inside a search (regex)
export const escapeRegex = (text = "") =>
  String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// "The Great Gatsby" -> "the-great-gatsby"
export const slugify = (text = "") =>
  String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

// 10.005 -> 10.01 (money)
export const round2 = (number) =>
  Math.round((Number(number) + Number.EPSILON) * 100) / 100;

// always gives plain text, so { "$gt": "" } can never reach the database
export const toText = (value) => (typeof value === "string" ? value.trim() : "");
