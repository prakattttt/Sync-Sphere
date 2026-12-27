import slugifyLib from "slugify";

interface SlugifyOptions {
  lower?: boolean;
  strict?: boolean;
  replacement?: string;
  fallback?: string;
}

export function slugify(value: string, options: SlugifyOptions = {}): string {
  const {
    lower = true,
    strict = true,
    replacement = "-",
    fallback = "untitled",
  } = options;

  if (!value || !value.trim()) {
    return fallback;
  }

  // Ensure the input contains at least one letter or number
  if (!/[\p{L}\p{N}]/u.test(value)) {
    return fallback;
  }

  const slug = slugifyLib(value, {
    lower,
    strict,
    replacement,
    trim: true,
  });

  return slug || fallback;
}

export function generateUniqueSlug(
  value: string,
  existingSlugs: string[],
): string {
  const baseSlug = slugify(value);
  const slugs = new Set(existingSlugs);

  if (!slugs.has(baseSlug)) {
    return baseSlug;
  }

  let counter = 1;
  let uniqueSlug = `${baseSlug}-${counter}`;

  while (slugs.has(uniqueSlug)) {
    counter++;
    uniqueSlug = `${baseSlug}-${counter}`;
  }

  return uniqueSlug;
}

export default slugify;
