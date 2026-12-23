"use client";

import { useState } from "react";
import { CldImage } from "@/_components/UI/CloudinaryImage";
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
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const router = useRouter();

  // Reset local order when the server sends fresh data (e.g. after router.refresh()).
  const [prevInitialImages, setPrevInitialImages] = useState(initialImages);
  if (initialImages !== prevInitialImages) {
    setPrevInitialImages(initialImages);
    setImages(initialImages);
  }

  const persistOrder = async (nextImages: ImageItem[]) => {
    await Promise.all(
      nextImages.map((image, index) =>
        fetch(`/api/sections/${sectionSlug}/images/${image.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: index }),
        })
      )
    );
    router.refresh();
  };

  const handleDropOnItem = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }

    const draggedIndex = images.findIndex((img) => img.id === draggedId);
    const targetIndex = images.findIndex((img) => img.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedId(null);
      return;
    }

    const nextImages = [...images];
    const [movedImage] = nextImages.splice(draggedIndex, 1);
    nextImages.splice(targetIndex, 0, movedImage);

    setImages(nextImages);
    setDraggedId(null);
    await persistOrder(nextImages);
  };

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
      <p className="text-subtle text-sm text-center py-8 border-2 border-dashed border-soft rounded-lg">
        No images yet. Upload images using the button above.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {images.map((image, index) => (
        <div
          key={image.id}
          draggable
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = "move";
            setDraggedId(image.id);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void handleDropOnItem(image.id);
          }}
          className="group relative rounded-md overflow-hidden border border-soft bg-surface-soft cursor-grab active:cursor-grabbing"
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
              <span className="absolute top-1 left-1 bg-secondary text-accent text-xs px-1.5 py-0.5 rounded">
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
                  className="flex-1 text-xs border border-strong rounded px-1.5 py-1 min-w-0 focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  onClick={() => handleAltSave(image.id)}
                  className="text-xs bg-secondary text-accent px-2 py-1 rounded hover:bg-primary cursor-pointer"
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
                className="w-full text-left text-xs text-muted truncate hover:text-strong cursor-pointer"
                title="Click to edit alt text"
              >
                {image.alt || <span className="italic">Add alt text</span>}
              </button>
            )}
          </div>

          <button
            onClick={() => handleDelete(image.id)}
            disabled={deletingId === image.id}
            className="absolute top-1 right-1 bg-button text-accent text-xs w-6 h-6 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-button disabled:opacity-60 cursor-pointer"
            title="Delete image"
          >
            {deletingId === image.id ? "…" : "✕"}
          </button>
        </div>
      ))}
    </div>
  );
}
