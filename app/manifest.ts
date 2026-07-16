import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Decision Receipt",
    short_name: "Receipt",
    description: "Keep the reasoning. Learn from the outcome.",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f0e9",
    theme_color: "#f2f0e9",
  };
}
