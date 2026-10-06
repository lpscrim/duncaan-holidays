"use client";

import React from "react";
import { useState } from "react";
import Contact from "@/_components/Contact/ContactForm";
import Button from "@/_components/UI/Button";

export default function ContactButton({
  children,
  className,
  style,
  contactPhone,
  propertyName,
  propertySlug,
  minNights = 1,
  ...props
}: Readonly<{
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  contactPhone?: string;
  propertyName?: string;
  propertySlug?: string;
  minNights?: number;
  [key: string]: unknown;
}>) {
  const [open, setOpen] = useState(false);

  return (
    <span className="inline-flex">
      <Button
        aria={props["aria-label"] as string | undefined}
        className={className}
        onClick={() => setOpen(true)}
        style={style}
      >
        {children}
      </Button>

      <Contact
        open={open}
        setOpen={setOpen}
        contactPhone={contactPhone}
        propertyName={propertyName}
        propertySlug={propertySlug}
        minNights={minNights}
      />
    </span>
  );
}
