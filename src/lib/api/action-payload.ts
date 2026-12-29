/** Reject ambiguous/malformed client payloads and keep the path-selected action authoritative. */
export function actionPayload(action: string, value: unknown): Record<string, unknown> | null {
  if (!action || typeof action !== "string") return null;
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (Object.hasOwn(data, "action") && data.action !== action) return null;
  return { ...data, action };
}
