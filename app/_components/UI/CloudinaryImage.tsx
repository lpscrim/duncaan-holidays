"use client";
import { CldImage as BaseCldImage } from "next-cloudinary";
import type { CldImageProps } from "next-cloudinary";
import NextImage from "next/image";

/**
 * Drop-in for CldImage. When `src` is a full URL (e.g. picsum.photos placeholder),
 * falls back to next/image so dev images render without a Cloudinary account.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function CldImage({ src, quality, ...rest }: CldImageProps) {
  if (typeof src === "string" && src.startsWith("http")) {
    return <NextImage src={src} alt={rest.alt ?? ""} {...(rest as any)} />;
  }
  return <BaseCldImage src={src} quality={quality} {...rest} />;
}

