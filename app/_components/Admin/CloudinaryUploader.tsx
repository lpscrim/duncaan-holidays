"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { CldUploadWidget } from "next-cloudinary";
import type { CloudinaryUploadWidgetResults } from "next-cloudinary";

interface CloudinaryUploaderProps {
  sectionSlug: string;
  allowVideo: boolean;
  uploading: boolean;
  onSuccess: (results: CloudinaryUploadWidgetResults) => void;
}

class CloudinaryUploadErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {}

  render() {
    if (this.state.hasError) {
      return (
        <button
          type="button"
          disabled
          title="Configure NEXT_PUBLIC_CLOUDINARY_API_KEY to enable uploads."
          className="bg-secondary text-accent text-sm font-medium px-4 py-2 rounded-md opacity-60 cursor-not-allowed"
        >
          Uploads unavailable
        </button>
      );
    }

    return this.props.children;
  }
}

export default function CloudinaryUploader({
  sectionSlug,
  allowVideo,
  uploading,
  onSuccess,
}: CloudinaryUploaderProps) {
  return (
    <CloudinaryUploadErrorBoundary>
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
        onSuccess={onSuccess}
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
    </CloudinaryUploadErrorBoundary>
  );
}