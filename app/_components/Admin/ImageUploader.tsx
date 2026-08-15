"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { CloudinaryUploadWidgetResults } from "next-cloudinary";
import { useRouter } from "next/navigation";

const CloudinaryUploader = dynamic(() => import("./CloudinaryUploader"), {
  ssr: false,
});

interface ImageUploaderProps {
  sectionSlug: string;
  allowVideo?: boolean;
}

export default function ImageUploader({ sectionSlug, allowVideo = false }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const router = useRouter();
  const cloudinaryEnabled = Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);

  const handleUploadSuccess = async (results: CloudinaryUploadWidgetResults) => {
    const info = results.info;
    if (!info || typeof info === "string") return;

    setUploading(true);
    try {
      const resourceType = (info as { resource_type?: string }).resource_type ?? "image";
      await fetch(`/api/sections/${sectionSlug}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicId: info.public_id,
          url: info.secure_url,
          alt: info.original_filename ?? "",
          width: (info as { width?: number }).width ?? 0,
          height: (info as { height?: number }).height ?? 0,
          resourceType,
        }),
      });
      router.refresh();
    } finally {
      setUploading(false);
    }
  };

  if (!cloudinaryEnabled) {
    return (
      <button
        type="button"
        disabled
        title="Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME to enable uploads."
        className="bg-secondary text-accent text-sm font-medium px-4 py-2 rounded-md opacity-60 cursor-not-allowed"
      >
        Uploads unavailable
      </button>
    );
  }

  return (
    <CloudinaryUploader
      sectionSlug={sectionSlug}
      allowVideo={allowVideo}
      uploading={uploading}
      onSuccess={handleUploadSuccess}
    />
  );
}
