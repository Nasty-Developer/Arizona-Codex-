/**
 * Sample order history and message previews for the customer demo.
 * Nothing here corresponds to a real transaction or conversation.
 */

export interface SampleOrder {
  id: string;
  reference: string;
  listingTitle: string;
  kindLabel: string;
  placedAt: string;
  statusLabel: string;
  totalInr: number;
  note: string;
}

export const SAMPLE_ORDERS: SampleOrder[] = [
  {
    id: "ord_1001",
    reference: "AZ-DEMO-1001",
    listingTitle: "Harbour Loom Cotton Shirt",
    kindLabel: "Product · demo cart review",
    placedAt: "2026-12-02T10:20:00.000Z",
    statusLabel: "Demo order recorded",
    totalInr: 1890,
    note: "Simulated checkout review. No payment was taken.",
  },
  {
    id: "ord_1002",
    reference: "AZ-DEMO-1002",
    listingTitle: "Third Wave Tiffin",
    kindLabel: "Food · menu preview",
    placedAt: "2026-11-18T13:05:00.000Z",
    statusLabel: "Demo order recorded",
    totalInr: 580,
    note: "Two thali lines. No kitchen was contacted.",
  },
  {
    id: "ord_1003",
    reference: "AZ-DEMO-1003",
    listingTitle: "Paper Kite Studio",
    kindLabel: "Freelancer · brief preview",
    placedAt: "2026-10-29T09:40:00.000Z",
    statusLabel: "Brief only",
    totalInr: 0,
    note: "No contract, invoice or payment exists for this brief.",
  },
];

export interface SampleThread {
  id: string;
  withLabel: string;
  subject: string;
  preview: string;
  updatedAt: string;
  unread: boolean;
}

export const SAMPLE_THREADS: SampleThread[] = [
  {
    id: "thr_1",
    withLabel: "Meridian Cooling (demo)",
    subject: "Two split units, one not cooling",
    preview: "Sample reply text. This thread is a mock and no provider received anything.",
    updatedAt: "2026-12-20T11:00:00.000Z",
    unread: true,
  },
  {
    id: "thr_2",
    withLabel: "Arizona support (demo)",
    subject: "Request AZ-REQ-4821 status",
    preview: "Sample support note explaining that the request was matched in the demo queue.",
    updatedAt: "2026-12-14T08:30:00.000Z",
    unread: false,
  },
  {
    id: "thr_3",
    withLabel: "Paper Kite Studio (demo)",
    subject: "Brief received",
    preview: "Sample acknowledgement. No message was actually delivered.",
    updatedAt: "2026-11-30T16:45:00.000Z",
    unread: false,
  },
];
