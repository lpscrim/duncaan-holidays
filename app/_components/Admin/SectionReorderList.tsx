"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SectionCard from "@/_components/Admin/SectionCard";

interface SectionItem {
  id: string;
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
  metadata: string;
  isVisible: boolean;
  order: number;
  images: Array<{
    publicId: string;
    alt: string;
  }>;
}

interface SectionReorderListProps {
  initialSections: SectionItem[];
}

export default function SectionReorderList({ initialSections }: SectionReorderListProps) {
  const [sections, setSections] = useState(initialSections);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const router = useRouter();

  // Reset local order when the server sends fresh data (e.g. after router.refresh()).
  const [prevInitialSections, setPrevInitialSections] = useState(initialSections);
  if (initialSections !== prevInitialSections) {
    setPrevInitialSections(initialSections);
    setSections(initialSections);
  }

  const persistOrder = async (nextSections: SectionItem[]) => {
    await fetch("/api/sections/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionIds: nextSections.map((section) => section.id),
      }),
    });

    router.refresh();
  };

  const handleDropOnItem = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }

    const draggedIndex = sections.findIndex((section) => section.id === draggedId);
    const targetIndex = sections.findIndex((section) => section.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedId(null);
      return;
    }

    const nextSections = [...sections];
    const [movedSection] = nextSections.splice(draggedIndex, 1);
    nextSections.splice(targetIndex, 0, movedSection);

    setSections(nextSections);
    setDraggedId(null);
    await persistOrder(nextSections);
  };

  if (sections.length === 0) {
    return (
      <p className="text-sm text-subtle italic">
        No sections yet. Create one with a property slug to get started.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {sections.map((section) => (
        <div
          key={section.id}
          draggable
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = "move";
            setDraggedId(section.id);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void handleDropOnItem(section.id);
          }}
          className="cursor-grab active:cursor-grabbing"
        >
          <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-subtle">
            <span>Drag to reorder</span>
          </div>
          <SectionCard
            section={{
              ...section,
              images: section.images.map((img) => ({
                publicId: img.publicId,
                alt: img.alt,
              })),
            }}
          />
        </div>
      ))}
    </div>
  );
}
