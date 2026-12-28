import type { MetadataRoute } from "next";

/** Lets the site be added to a phone's home screen and open like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mera Bill",
    short_name: "Mera Bill",
    description: "Open your electricity bill, track your units, and estimate the next one.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f3fa",
    theme_color: "#f4f3fa",
    icons: [
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
