import type { MetadataRoute } from "next";

/** The prototype is not for indexing: it contains synthetic data only. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", disallow: "/" }],
  };
}
