"use client";

import { ReactGoogleReviews } from "react-google-reviews";
import "react-google-reviews/dist/index.css";

interface ReviewsProps {
  propertyName: string;
  widgetId: string;
}

export default function Reviews({ propertyName, widgetId }: ReviewsProps) {
  if (!widgetId) return null;

  return (
    <section className="container mx-auto mt-8 px-0 sm:px-2 py-16 lg:py-24 border bg-surface rounded-md">
      <div className="mx-auto mb-16 text-center">
        <h2 className="text-foreground text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
          What Our Guests Say
        </h2>
        <div className="w-16 h-1 bg-accent my-4 rounded mx-auto" />
      </div>
      <ReactGoogleReviews
        layout="carousel"
        featurableId={widgetId}
        theme="light"
        nameDisplay="firstNamesOnly"
        reviewVariant="card"
        hideEmptyReviews
        structuredData
        brandName={propertyName}
        productName={`${propertyName} Holiday Rental`}
        productDescription={`Guest reviews for ${propertyName}.`}
        carouselAutoplay
        carouselSpeed={5000}
        maxCharacters={200}
      />
    </section>
  );
}
