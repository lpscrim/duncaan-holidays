import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  staticPageGenerationTimeout: 180,

  // Old booking pages: stays are booked by enquiry on the property page
  async redirects() {
    return [
      { source: "/book/success", destination: "/", permanent: false },
      { source: "/:propertySlug/book/:path*", destination: "/:propertySlug", permanent: false },
    ];
  },

  images: {
    // Don't set `unoptimized` here: it also stops Cloudinary resizing photos.
    // Non-Cloudinary images opt out individually instead.
    qualities: [70, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "a0.muscache.com",
      },
    ],
  },

};

export default nextConfig;

