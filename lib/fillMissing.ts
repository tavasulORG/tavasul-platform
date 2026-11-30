type PlainObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is PlainObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Adds to `stored` the fields it lacks, taken from `saved`, inside nested objects too. Whatever
 * `stored` already has wins, including empty values, and its lists are used exactly as they are.
 *
 * An editor draft kept in the browser may be older than fields added to the record since (a new
 * About section, a new setting); without them the preview and the save would fail.
 */
export function fillMissing<T>(stored: T, saved: T): T {
  if (!isPlainObject(stored) || !isPlainObject(saved)) return stored;
  const filled: PlainObject = { ...saved, ...stored };
  for (const key of Object.keys(stored)) filled[key] = fillMissing<unknown>(stored[key], saved[key]);
  return filled as T;
}
