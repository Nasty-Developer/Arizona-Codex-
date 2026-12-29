import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { businessDetail } from "@/lib/data/catalog";
import { BusinessPage } from "@/components/listings/business-page";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const detail = await businessDetail(slug);
  if (!detail) return { title: "Listing not found" };
  return { title: detail.business.name, description: detail.business.description.slice(0, 155) };
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  const detail = await businessDetail(slug);
  if (!detail) notFound();
  return <BusinessPage detail={detail} />;
}
