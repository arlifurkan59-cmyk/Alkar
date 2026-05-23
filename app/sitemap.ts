import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

const BASE_URL = SITE_URL;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
      images: [
        `${BASE_URL}/img/galeri1.jpg`,
        `${BASE_URL}/img/galeri2.jpg`,
        `${BASE_URL}/img/galeri3.jpg`,
        `${BASE_URL}/img/galeri4.jpg`,
      ],
    },
  ];
}
