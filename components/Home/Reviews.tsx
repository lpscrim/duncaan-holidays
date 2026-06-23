"use client";

import { ReactGoogleReviews } from "react-google-reviews";
import "react-google-reviews/dist/index.css";

const FEATURABLE_WIDGET_ID = process.env.NEXT_PUBLIC_FEATURABLE_WIDGET_ID!;

export default function Reviews() {
  return (
    <section className="container mx-auto mt-8 px-0 sm:px-2 py-16 lg:py-24 border bg-white/50 rounded-md">
      <div className="mx-auto mb-16 text-center">
        <h2 className="text-foreground text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
          What Our Guests Say
        </h2>
        <div className="w-16 h-1 bg-accent my-4 rounded mx-auto" />
      </div>
      <ReactGoogleReviews
        layout="carousel"
        featurableId={FEATURABLE_WIDGET_ID}
        theme="light"
        nameDisplay="firstNamesOnly"
        reviewVariant="card"
        hideEmptyReviews
        structuredData
        brandName="Hillside House"
        productName="Hillside House Holiday Rental"
        productDescription="Spacious holiday home in Elgol, Isle of Skye with stunning Cuillin views."
        carouselAutoplay
        carouselSpeed={5000}
        maxCharacters={200}
      />
    </section>
  );
}
