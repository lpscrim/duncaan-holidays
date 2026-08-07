import Link from "next/link";
import { CldImage } from "@/_components/UI/CloudinaryImage";

interface SectionCardProps {
  section: {
    id: string;
    slug: string;
    name: string;
    title: string;
    isVisible: boolean;
    images: { publicId: string; alt: string }[];
  };
}

export default function SectionCard({ section }: SectionCardProps) {
  const coverImage = section.images[0];

  return (
    <Link
      href={`/admin/sections/${section.slug}`}
      className="group block bg-accent rounded-lg shadow hover:shadow-md transition-shadow overflow-hidden border border-soft"
    >
      <div className="relative aspect-video bg-surface-muted">
        {coverImage ? (
          <CldImage
            src={coverImage.publicId}
            alt={coverImage.alt || section.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            quality="auto"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-subtle text-sm">
            No image
          </div>
        )}
        {!section.isVisible && (
          <span className="absolute top-2 right-2 bg-secondary text-accent text-xs px-2 py-0.5 rounded">
            Hidden
          </span>
        )}
      </div>
      <div className="p-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-strong group-hover:text-foreground/90 transition-colors">
            {section.name}
          </h3>
          <p className="text-xs text-muted mt-0.5">
            {section.images.length} image{section.images.length !== 1 ? "s" : ""}
          </p>
        </div>
        <span className="text-subtle group-hover:text-foreground/90 transition-colors text-sm">
          Edit →
        </span>
      </div>
    </Link>
  );
}
