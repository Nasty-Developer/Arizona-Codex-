/** Verified Pexels photo sources. These are illustrative stock, never provider/professional identities. */
export const PHOTO_SOURCES = {
  "artisan": "https://www.pexels.com/photo/hands-of-potter-making-clay-pot-16272009/",
  "neighbourhood": "https://www.pexels.com/photo/cozy-cafe-interior-with-natural-light-and-plants-31133774/",
  "dining": "https://www.pexels.com/photo/delicious-indian-curry-in-creamy-sauce-with-naan-33430557/",
  "home-services": "https://www.pexels.com/photo/red-and-black-vacuum-in-close-up-shot-9462141/",
  "repairs": "https://www.pexels.com/photo/crop-mechanic-choosing-metal-tools-for-repair-in-garage-3855223/",
  "food": "https://www.pexels.com/photo/restaurant-interior-18658223/",
  "shopping": "https://www.pexels.com/photo/clothes-racks-in-a-boutique-5424922/",
  "creative": "https://www.pexels.com/photo/samples-on-a-desk-8367791/",
  "health": "https://www.pexels.com/photo/home-gym-equipment-on-yoga-mat-34213999/",
  "learning": "https://www.pexels.com/photo/open-books-lying-on-desk-9871139/",
  "mobility": "https://www.pexels.com/photo/a-yellow-car-driving-down-the-street-15141228/",
  "events": "https://www.pexels.com/photo/elegant-wedding-reception-with-floral-decorations-37710440/",
  "beauty": "https://www.pexels.com/photo/photo-of-the-interior-of-a-salon-7750109/",
  "studio-meridian": "https://www.pexels.com/photo/creative-design-workspace-with-color-swatches-37663437/",
  "anayas-tiffin": "https://www.pexels.com/photo/traditional-indian-vegetarian-thali-meal-32797056/",
  "clarity-maths-lab": "https://www.pexels.com/photo/calculator-and-notebook-on-study-desk-36488453/",
  "marina-bakehouse": "https://www.pexels.com/photo/delicious-sourdough-bread-on-table-6605343/",
  "copperline-home": "https://www.pexels.com/photo/kitchen-cleaning-equipment-10568362/",
  "lakeside-physio": "https://www.pexels.com/photo/empty-white-bed-near-window-263201/",
  "harbour-loom": "https://www.pexels.com/photo/a-stack-of-assorted-folded-fabrics-on-a-shelf-6766360/",
  "marigold-events": "https://www.pexels.com/photo/flowers-on-table-11474280/",
  "northwind-cooling": "https://www.pexels.com/photo/wall-mounted-air-conditioner-in-modern-interior-38788452/",
  "quiet-cut-salon": "https://www.pexels.com/photo/barber-s-tool-on-table-897271/",
  "ridge-motors-care": "https://www.pexels.com/photo/close-up-of-a-mechanic-fixing-an-engine-8985519/",
  "vesu-plumbing-co": "https://www.pexels.com/photo/close-up-of-man-using-a-spanner-16509869/"
} as const;

const CATEGORY_PHOTOS = new Set<string>(["dining","home-services","repairs","food","shopping","creative","health","learning","mobility","events","beauty"]);
const LISTING_PHOTOS = new Set<string>(["studio-meridian","anayas-tiffin","clarity-maths-lab","marina-bakehouse","copperline-home","lakeside-physio","harbour-loom","marigold-events","northwind-cooling","quiet-cut-salon","ridge-motors-care","vesu-plumbing-co"]);
export const PHOTO_BASE = "/marketplace-photos/v1";

export function marketplacePhoto(categorySlug: string, listingSlug?: string) {
  const listingSpecific = Boolean(listingSlug && LISTING_PHOTOS.has(listingSlug));
  const key = listingSpecific ? listingSlug! : CATEGORY_PHOTOS.has(categorySlug) ? categorySlug : null;
  if (!key) return null;
  return { key, listingSpecific, source: PHOTO_SOURCES[key as keyof typeof PHOTO_SOURCES], small: `${PHOTO_BASE}/${key}-320.webp`, medium: `${PHOTO_BASE}/${key}-480.webp`, large: `${PHOTO_BASE}/${key}-800.webp` };
}
