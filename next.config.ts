import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Nuotraukos naudojamos tiesiogiai iš gamintojų svetainių (verbatim URL
    // duomenų faile). scripts/download-images.sh papildomai parsisiunčia jas į
    // /public/boats kaip atsarginę kopiją.
    remotePatterns: [
      { protocol: "https", hostname: "finvalboats.com" },
      { protocol: "https", hostname: "cdn.media.brandt.fi" },
      { protocol: "https", hostname: "terhi.fi" },
      { protocol: "https", hostname: "linder.se" },
      { protocol: "https", hostname: "laivynas.lt" },
      { protocol: "https", hostname: "www.laivynas.lt" },
    ],
  },
};

export default nextConfig;
