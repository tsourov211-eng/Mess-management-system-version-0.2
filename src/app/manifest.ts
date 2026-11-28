import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "OurMess - Smart Mess Management",
    short_name: "OurMess",
    description:
      "A smart mess management system for daily meals, bazaar expenses, seat rent, and transparent monthly reports.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#FFFBF5",
    theme_color: "#FF6B00",
    lang: "bn",
    dir: "ltr",
    categories: ["lifestyle", "productivity", "finance"],
    launch_handler: {
      client_mode: ["navigate-existing", "auto"],
    },
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Daily Meals",
        short_name: "Meals",
        description: "Open daily meal sheet and tracking",
        url: "/meals",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Bazaar & Expenses",
        short_name: "Bazaar",
        description: "View or record mess bazaar expenses",
        url: "/bazaar",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Monthly Reports",
        short_name: "Reports",
        description: "Check monthly mess balance and reports",
        url: "/reports",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
    ],
  };
}
