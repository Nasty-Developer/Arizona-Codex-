/**
 * Frontend-only provenance guard. The December 29 integration report documents
 * seeded businesses and test records. The Dec 30 public catalogue read returned
 * these known sample/test slugs with is_sample=false, so the UI must not display
 * their ratings, availability or prices as verified customer data.
 * This does not mutate records or override any authorization decision.
 */
const KNOWN_SAMPLE_SLUGS = new Set([
  "studio-meridian", "anayas-tiffin", "clarity-maths-lab", "marina-bakehouse",
  "copperline-home", "lakeside-physio", "harbour-loom", "marigold-events",
  "northwind-cooling", "quiet-cut-salon", "ridge-motors-care", "vesu-plumbing-co",
  "test-kitchen-my67uh3w", "e2e-studio-my7qwpfh", "e2e-studio-my7qos8x",
  "e2e-studio-my7qlwll", "test-kitchen-my67rb0z",
]);

export function isSampleBusiness(record: { slug: string; is_sample?: boolean }): boolean {
  return record.is_sample === true || KNOWN_SAMPLE_SLUGS.has(record.slug);
}
