import type { City } from "@/lib/types";

/** Sample cities. Area labels are invented demo strings, never real addresses. */
export const CITIES: City[] = [
  { id: "mumbai", name: "Mumbai", region: "Maharashtra", areas: ["Harbour Line", "West Ridge", "Mill Quarter", "Sea Link South", "North Gardens"] },
  { id: "pune", name: "Pune", region: "Maharashtra", areas: ["Riverfront", "Hill Road", "Tech Park East", "Old Town"] },
  { id: "bengaluru", name: "Bengaluru", region: "Karnataka", areas: ["Lake View", "Cantonment", "Silicon Belt", "Garden City North"] },
  { id: "delhi", name: "Delhi NCR", region: "Delhi", areas: ["Central Square", "Ridge Colony", "Airport Corridor", "East Market"] },
  { id: "hyderabad", name: "Hyderabad", region: "Telangana", areas: ["Charminar Side", "Cyber Corridor", "Banjara Ridge"] },
  { id: "ahmedabad", name: "Ahmedabad", region: "Gujarat", areas: ["River Walk", "Textile Quarter", "West End"] },
  { id: "jaipur", name: "Jaipur", region: "Rajasthan", areas: ["Pink Quarter", "Fort Road", "Civil Lines"] },
  { id: "kolkata", name: "Kolkata", region: "West Bengal", areas: ["Salt Quarter", "Park Circus", "North Lanes"] },
  { id: "chennai", name: "Chennai", region: "Tamil Nadu", areas: ["Marina Side", "T Nagar West", "OMR Belt"] },
  { id: "surat", name: "Surat", region: "Gujarat", areas: ["Diamond Quarter", "Ring Road", "Vesu End"] },
];

export const DEFAULT_CITY_ID = "mumbai";

export function cityById(id: string | null): City {
  return CITIES.find((c) => c.id === id) ?? CITIES[0]!;
}
