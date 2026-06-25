import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Apex — Execute at Your Peak",
    short_name: "Apex",
    description: "The AI-powered productivity system built for high performers.",
    start_url: "/",
    display: "standalone",
    background_color: "#05050A",
    theme_color: "#05050A",
    icons: [
      {
        src: "/icon.png",
        sizes: "any",
        type: "image/png",
      },
    ],
  };
}
