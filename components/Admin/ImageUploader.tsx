"use client";

import { useState } from "react";
import { CldUploadWidget } from "next-cloudinary";
import type { CloudinaryUploadWidgetResults } from "next-cloudinary";
import { useRouter } from "next/navigation";

interface ImageUploaderProps {
  sectionSlug: string;
  allowVideo?: boolean;
}

export default function ImageUploader({ sectionSlug, allowVideo = false }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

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

  return (
    <CldUploadWidget
      signatureEndpoint="/api/cloudinary/sign"
      options={{
        folder: `bnb/${sectionSlug}`,
        multiple: true,
        maxFiles: 10,
        resourceType: allowVideo ? "auto" : "image",
        clientAllowedFormats: allowVideo
          ? ["jpg", "jpeg", "png", "webp", "avif", "mp4", "mov", "webm"]
          : ["jpg", "jpeg", "png", "webp", "avif"],
      }}
      onSuccess={handleUploadSuccess}
    >
      {({ open }) => (
        <button
          onClick={() => open()}
          disabled={uploading}
          className="bg-secondary text-accent text-sm font-medium px-4 py-2 rounded-md hover:bg-primary disabled:opacity-60 transition-colors cursor-pointer"
        >
          {uploading ? "Saving..." : allowVideo ? "Upload Image / Video" : "Upload Images"}
        </button>
      )}
    </CldUploadWidget>
  );
}
