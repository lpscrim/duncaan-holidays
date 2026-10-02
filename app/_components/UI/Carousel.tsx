"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { CldImage } from "./CloudinaryImage";

export interface CarouselImage {
  publicId: string;
  alt: string;
}

export default function Carousel({ images }: { images: CarouselImage[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: images.length > 1,
    align: "start",
    breakpoints: {
      "(min-width: 768px)": { slidesToScroll: 1, containScroll: "trimSnaps" },
    },
  });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") emblaApi.scrollPrev();
      if (e.key === "ArrowRight") emblaApi.scrollNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [emblaApi]);

  if (images.length === 0) return null;

  return (
    <div className="relative w-full">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {images.map((img, i) => (
            <div
              key={`${img.publicId}-${i}`}
              className="relative h-[20vh] min-w-0 shrink-0 grow-0 basis-full sm:h-[35vh] lg:h-[30vh] lg:basis-[calc(33.333%-0.75rem)] lg:pl-2 lg:pr-2"
            >
              <div className="h-full w-full overflow-hidden rounded-none lg:rounded-sm">
                <CldImage
                  src={img.publicId}
                  alt={img.alt || "Property photo"}
                  fill
                  draggable={false}
                  priority={i === 0}
                  loading={i === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 767px) 100vw, 33vw"
                  className="pointer-events-none h-full w-full object-cover"
                  quality="auto"
                  format="auto"
                  dpr="auto"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={scrollPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-background/70 p-2 text-foreground shadow-md transition hover:bg-background cursor-pointer"
          >
            <ChevronLeftIcon className="h-6 w-6" />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={scrollNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-background/70 p-2 text-foreground shadow-md transition hover:bg-background cursor-pointer"
          >
            <ChevronRightIcon className="h-6 w-6" />
          </button>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to image ${i + 1}`}
                onClick={() => scrollTo(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === selectedIndex ? "w-6 bg-background" : "w-2 bg-background/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
