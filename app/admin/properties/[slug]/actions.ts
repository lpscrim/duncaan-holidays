"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { normaliseSeasonPricing, seasonPricingKey, type SeasonPricing } from "@/lib/seasonPricing";
import { revalidatePath } from "next/cache";

export async function updateProperty(
  slug: string,
  data: {
    name?: string;
    isActive?: boolean;
    icalUrls?: string[];
    latitude?: number;
    longitude?: number;
    nightlyRate?: number;
    minNights?: number;
    reviewsWidgetId?: string;
    thingsToKnow?: Record<string, string>;
    seasonPricing?: SeasonPricing;
  }
) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  await prisma.property.update({
    where: { slug },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
      ...(data.icalUrls !== undefined && { icalUrls: JSON.stringify(data.icalUrls) }),
      ...(data.latitude !== undefined && { latitude: data.latitude }),
      ...(data.longitude !== undefined && { longitude: data.longitude }),
      ...(data.nightlyRate !== undefined && { nightlyRate: data.nightlyRate }),
      ...(data.minNights !== undefined && { minNights: data.minNights }),
      ...(data.reviewsWidgetId !== undefined && { reviewsWidgetId: data.reviewsWidgetId }),
      ...(data.thingsToKnow !== undefined && { thingsToKnow: JSON.stringify(data.thingsToKnow) }),
    },
  });

  if (data.seasonPricing !== undefined) {
    const key = seasonPricingKey(slug);
    const value = JSON.stringify(normaliseSeasonPricing(data.seasonPricing));
    await prisma.siteConfig.upsert({ where: { key }, update: { value }, create: { key, value } });
  }

  revalidatePath("/admin/properties");
  revalidatePath(`/admin/properties/${slug}`);
  revalidatePath(`/${slug}`);
}
