import { prisma } from "@/lib/prisma";
import { cache } from "react";

export type SectionWithImages = Awaited<ReturnType<typeof getSection>>;
export type ImageData = NonNullable<SectionWithImages>["images"][number];

export const getSection = cache(async (slug: string) => {
  try {
    return await prisma.section.findUnique({
      where: { slug, isVisible: true },
      include: {
        images: { orderBy: { order: "asc" } },
      },
    });
  } catch {
    return null;
  }
});

export const getAllSections = cache(async ({ allImages = false }: { allImages?: boolean } = {}) => {
  try {
    return await prisma.section.findMany({
      where: { isVisible: true },
      orderBy: { order: "asc" },
      include: {
        images: { orderBy: { order: "asc" }, ...(!allImages && { take: 1 }) },
      },
    });
  } catch {
    return [];
  }
});

export const getSiteConfig = cache(async () => {
  try {
    const configs = await prisma.siteConfig.findMany();
    return Object.fromEntries(configs.map((c) => [c.key, c.value])) as Record<
      string,
      string
    >;
  } catch {
    return {} as Record<string, string>;
  }
});

export const getAllSectionsAdmin = async () => {
  return prisma.section.findMany({
    orderBy: { order: "asc" },
    include: {
      images: { orderBy: { order: "asc" } },
    },
  });
};

export const getSectionAdmin = async (slug: string) => {
  return prisma.section.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { order: "asc" } },
    },
  });
};
