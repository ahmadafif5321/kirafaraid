import type { MetadataRoute } from "next";

const BASE_URL = "https://faraid.megu.my";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
    { path: "/", changeFrequency: "monthly", priority: 1 },
    { path: "/kira", changeFrequency: "monthly", priority: 0.9 },
    { path: "/belajar", changeFrequency: "monthly", priority: 0.7 },
    { path: "/statistik", changeFrequency: "weekly", priority: 0.6 },
    { path: "/sadaqah", changeFrequency: "monthly", priority: 0.6 },
    { path: "/soalan-lazim", changeFrequency: "monthly", priority: 0.6 },
    { path: "/metodologi", changeFrequency: "monthly", priority: 0.5 },
    { path: "/penafian", changeFrequency: "yearly", priority: 0.3 },
    { path: "/privasi", changeFrequency: "yearly", priority: 0.3 },
  ];

  const lastModified = new Date();

  return routes.map(({ path, changeFrequency, priority }) => ({
    url: `${BASE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
