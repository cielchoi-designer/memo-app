import type { MetadataRoute } from "next";
import { themeColors } from "./_lib/theme-colors";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "메모",
    short_name: "메모",
    description: "메모 앱",
    lang: "ko",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: themeColors["surface/page"].light,
    theme_color: themeColors["surface/page"].light,
    icons: [192, 512].flatMap((size) => [
      {
        src: `/icons/pwa/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "any" as const,
      },
      {
        src: `/icons/pwa/icon-maskable-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "maskable" as const,
      },
    ]),
  };
}
