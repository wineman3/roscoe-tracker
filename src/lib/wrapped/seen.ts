/**
 * Whether this browser has watched a year's Wrapped. A cookie, not the
 * database: most visitors never log in.
 */
const cookieName = (year: number) => `roscoe_wrapped_${year}`;

export function hasSeenWrapped(year: number) {
  return document.cookie.split("; ").some((c) => c === `${cookieName(year)}=seen`);
}

export function markWrappedSeen(year: number) {
  document.cookie = `${cookieName(year)}=seen; path=/; max-age=${60 * 60 * 24 * 400}; samesite=lax`;
}
