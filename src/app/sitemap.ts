import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/services", "/barbers", "/book"].map((path) => ({
    url: new URL(path, siteUrl()).toString(),
  }));
}
