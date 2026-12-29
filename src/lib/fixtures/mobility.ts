/**
 * Conceptual mobility discovery. No dispatch, no fare quote, no tracking.
 * Distances and durations below are illustrative demo numbers.
 */

export interface MobilityOption {
  id: string;
  name: string;
  mode: "cab" | "auto" | "two-wheeler" | "shuttle" | "self-drive" | "bike-rental";
  summary: string;
  seats: string;
  /** Illustrative only. Not a quote. */
  indicativeFromInr: number;
  notes: string[];
}

export const MOBILITY_OPTIONS: MobilityOption[] = [
  {
    id: "mob_cab_standard",
    name: "Standard cab",
    mode: "cab",
    summary: "Four seats, air conditioned, luggage for two.",
    seats: "4 seats",
    indicativeFromInr: 220,
    notes: ["Conceptual option", "No live dispatch in this phase"],
  },
  {
    id: "mob_auto_share",
    name: "Shared auto",
    mode: "auto",
    summary: "Three seats, short hops within one area.",
    seats: "3 seats",
    indicativeFromInr: 60,
    notes: ["Conceptual option", "Area-to-area only in the demo model"],
  },
  {
    id: "mob_two_wheeler",
    name: "Two-wheeler ride",
    mode: "two-wheeler",
    summary: "One rider, small bag only.",
    seats: "1 rider",
    indicativeFromInr: 90,
    notes: ["Conceptual option", "Helmet required"],
  },
  {
    id: "mob_shuttle",
    name: "Neighbourhood shuttle",
    mode: "shuttle",
    summary: "Fixed loop between three demo areas, every 20 minutes.",
    seats: "12 seats",
    indicativeFromInr: 35,
    notes: ["Conceptual option", "Fixed demo stops only"],
  },
  {
    id: "mob_self_drive",
    name: "Self-drive rental",
    mode: "self-drive",
    summary: "Hourly or daily, fuel not included.",
    seats: "5 seats",
    indicativeFromInr: 1400,
    notes: ["Conceptual option", "Documents and deposit would be required later"],
  },
  {
    id: "mob_bike_rental",
    name: "Bike rental",
    mode: "bike-rental",
    summary: "Daily rental for short city use.",
    seats: "1 rider",
    indicativeFromInr: 450,
    notes: ["Conceptual option", "Licence check would be required later"],
  },
];

export const MOBILITY_BY_ID = new Map(MOBILITY_OPTIONS.map((m) => [m.id, m]));
