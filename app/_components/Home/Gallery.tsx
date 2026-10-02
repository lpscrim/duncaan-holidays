import { getSection } from "@/lib/data";
import Carousel from "@/_components/UI/Carousel";

export default async function Gallery({ propertySlug }: { propertySlug?: string }) {
  const prefix = propertySlug ? `${propertySlug}-` : "";
  const section = await getSection(`${prefix}gallery`);
  const images = section?.images ?? [];

  if (images.length === 0) return null;

  return (
    <section id="gallery" aria-label="Photo gallery" className="w-lvw py-8 lg:py-16">
      <Carousel images={images.map((img) => ({ publicId: img.publicId, alt: img.alt }))} />
    </section>
  );
}
