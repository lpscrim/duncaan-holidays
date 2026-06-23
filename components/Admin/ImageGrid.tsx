"use client";

import { useState } from "react";
import { CldImage } from "next-cloudinary";
import { useRouter } from "next/navigation";

interface ImageItem {
  id: string;
  publicId: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  order: number;
  resourceType: string;
}

interface ImageGridProps {
  sectionSlug: string;
  initialImages: ImageItem[];
}

export default function ImageGrid({ sectionSlug, initialImages }: ImageGridProps) {
  const [images, setImages] = useState(initialImages);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [altDrafts, setAltDrafts] = useState<Record<string, string>>({});
  const router = useRouter();

  const handleDelete = async (imageId: string) => {
    if (!confirm("Delete this image? This cannot be undone.")) return;
    setDeletingId(imageId);
    try {
      await fetch(`/api/sections/${sectionSlug}/images/${imageId}`, {
        method: "DELETE",
      });
      setImages((prev) => prev.filter((img) => img.id !== imageId));
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  };

  const handleAltSave = async (imageId: string) => {
    const alt = altDrafts[imageId] ?? "";
    await fetch(`/api/sections/${sectionSlug}/images/${imageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alt }),
    });
    setImages((prev) =>
      prev.map((img) => (img.id === imageId ? { ...img, alt } : img))
    );
    setEditingId(null);
  };

  if (images.length === 0) {
    return (
      <p className="text-gray-400 text-sm text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
        No images yet. Upload images using the button above.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {images.map((image, index) => (
        <div
          key={image.id}
          className="group relative rounded-md overflow-hidden border border-gray-200 bg-gray-50"
        >
          <div className="relative aspect-video">
            {image.resourceType === "video" ? (
              <video
                src={image.url}
                className="h-full w-full object-cover"
                muted
                preload="metadata"
              />
            ) : (
              <CldImage
                src={image.publicId}
                alt={image.alt || "Section image"}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover"
                quality="auto"
              />
            )}
            {index === 0 && (
              <span className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded">
                {image.resourceType === "video" ? "Video" : "Cover"}
              </span>
            )}
          </div>

          <div className="p-2">
            {editingId === image.id ? (
              <div className="flex gap-1">
                <input
                  type="text"
                  value={altDrafts[image.id] ?? image.alt}
                  onChange={(e) =>
                    setAltDrafts((prev) => ({ ...prev, [image.id]: e.target.value }))
                  }
                  placeholder="Alt text"
                  className="flex-1 text-xs border border-gray-300 rounded px-1.5 py-1 min-w-0 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={() => handleAltSave(image.id)}
                  className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 cursor-pointer"
                >
                  ✓
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setEditingId(image.id);
                  setAltDrafts((prev) => ({ ...prev, [image.id]: image.alt }));
                }}
                className="w-full text-left text-xs text-gray-500 truncate hover:text-gray-700 cursor-pointer"
                title="Click to edit alt text"
              >
                {image.alt || <span className="italic">Add alt text</span>}
              </button>
            )}
          </div>

          <button
            onClick={() => handleDelete(image.id)}
            disabled={deletingId === image.id}
            className="absolute top-1 right-1 bg-red-600 text-white text-xs w-6 h-6 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            title="Delete image"
          >
            {deletingId === image.id ? "…" : "✕"}
          </button>
        </div>
      ))}
    </div>
  );
}
