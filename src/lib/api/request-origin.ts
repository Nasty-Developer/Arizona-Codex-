/** Same-origin browser write check; requests without Origin are allowed for non-browser clients. */
export function trustedWriteOrigin(origin: string | null, expectedOrigin: string, fetchSite: string | null): boolean {
  if (fetchSite === "cross-site") return false;
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(expectedOrigin).origin;
  } catch {
    return false;
  }
}
