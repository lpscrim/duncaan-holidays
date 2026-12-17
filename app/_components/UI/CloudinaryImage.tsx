"use client";
import { CldImage as BaseCldImage } from "next-cloudinary";
import type { CldImageProps } from "next-cloudinary";
import NextImage from "next/image";

/**
 * Drop-in for CldImage. When `src` is a full URL (e.g. picsum.photos placeholder),
 * falls back to next/image so dev images render without a Cloudinary account.
 *
 * We default Cloudinary to auto quality/format/DPR so it serves smaller,
 * responsive images for the rendered size instead of the original upload.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function CldImage({ src, quality, format, dpr, ...rest }: CldImageProps) {
  if (typeof src === "string" && src.startsWith("http")) {
    return <NextImage unoptimized src={src} alt={rest.alt ?? ""} quality={quality ? Number(quality) : 75} {...(rest as any)} />;
  }

  return (
    <BaseCldImage
      src={src}
      quality={quality ?? "auto"}
      format={format ?? "auto"}
      dpr={dpr ?? "auto"}
      {...rest}
    />
  );
}

