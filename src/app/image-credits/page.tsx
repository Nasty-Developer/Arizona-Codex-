import type { Metadata } from "next";
import Link from "next/link";
import { PHOTO_SOURCES } from "@/lib/marketplace-photos";

export const metadata: Metadata = { title: "Photography credits", description: "Sources and licensing of Arizona marketplace imagery." };

export default function ImageCreditsPage() {
  return <div className="container-page py-8 sm:py-12">
    <Link href="/" className="text-sm font-medium text-accent hover:underline">Back to marketplace</Link>
    <h1 className="mt-3 text-3xl font-bold text-ink">Photography credits</h1>
    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">Arizona uses <a href="https://www.pexels.com/license/" className="font-medium text-accent underline">Pexels-licensed stock photography</a> for illustration. These photographs do not represent the named businesses, staff, customers or premises and do not imply endorsement. See each original source below.</p>
    <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(PHOTO_SOURCES).map(([key, source]) => <li key={key}><a href={source} className="block rounded-lg border border-line bg-surface p-3 text-sm font-medium capitalize text-accent hover:underline">{key.replaceAll("-", " ")}</a></li>)}
    </ul>
  </div>;
}
