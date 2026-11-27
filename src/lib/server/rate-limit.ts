import "server-only";

// Simple per-server memory limit: counts attempts for each key in a 15 minute window.
const records = new Map<string, { count: number; since: number }>();
const WINDOW = 15 * 60_000;

function current(key: string) {
  const record = records.get(key);
  return record && Date.now() - record.since <= WINDOW ? record : { count: 0, since: Date.now() };
}

export function isLimited(key: string, limit: number) {
  return current(key).count >= limit;
}

export function countAttempt(key: string) {
  const record = current(key);
  records.set(key, { ...record, count: record.count + 1 });
}

export function clearAttempts(key: string) {
  records.delete(key);
}

// Counts this attempt and says whether it is over the limit.
export function tooMany(key: string, limit: number) {
  if (isLimited(key, limit)) return true;
  countAttempt(key);
  return false;
}
