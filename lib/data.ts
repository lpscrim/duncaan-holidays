import { prisma } from "@/lib/prisma";
import { cache } from "react";

const hasDatabase = Boolean(process.env.DATABASE_URL);

export type SectionWithImages = Awaited<ReturnType<typeof getSection>>;
export type ImageData = NonNullable<SectionWithImages>["images"][number];

export const getSection = cache(async (slug: string) => {
  if (!hasDatabase) return null;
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
  if (!hasDatabase) return [];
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
  if (!hasDatabase) return {} as Record<string, string>;
  try {
    const configs = await prisma.siteConfig.findMany();
    return Object.fromEntries(configs.map((config: { key: string; value: string }) => [config.key, config.value])) as Record<
      string,
      string
    >;
  } catch {
    return {} as Record<string, string>;
  }
});

export const getAllSectionsAdmin = async () => {
  if (!hasDatabase) return [];
  return prisma.section.findMany({
    orderBy: { order: "asc" },
    include: {
      images: { orderBy: { order: "asc" } },
    },
  });
};

export const getSectionAdmin = async (slug: string) => {
  if (!hasDatabase) return null;
  return prisma.section.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { order: "asc" } },
    },
  });
};

// ── Property queries ──────────────────────────────────────────────────────────

export type PropertyData = Awaited<ReturnType<typeof getActiveProperties>>[number];

/** Top-level bookable properties and groups (no rooms). */
export const getActiveProperties = cache(async () => {
  if (!hasDatabase) return [];
  try {
    return await prisma.property.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { order: "asc" },
    });
  } catch {
    return [];
  }
});

/** Property groups (and their rooms/sections) that are not exposed in the admin UI. */
export const HIDDEN_ADMIN_PROPERTY_SLUGS = ["bnb"];

/** True when a property slug (or its section/room slug) belongs to a hidden admin property. */
export const isHiddenAdminSlug = (slug: string) =>
  HIDDEN_ADMIN_PROPERTY_SLUGS.some(
    (hidden) => slug === hidden || slug.startsWith(`${hidden}-`)
  );

/** All visible properties including inactive, for admin. */
export const getAllPropertiesAdmin = async () => {
  if (!hasDatabase) return [];
  const properties = await prisma.property.findMany({
    orderBy: [{ parentId: "asc" }, { order: "asc" }],
    include: {
      bookings: { where: { status: "confirmed" }, select: { id: true } },
    },
  });
  const hiddenIds = new Set(
    properties
      .filter((p: { slug: string }) => HIDDEN_ADMIN_PROPERTY_SLUGS.includes(p.slug))
      .map((p: { id: string }) => p.id)
  );
  return properties.filter(
    (p: { slug: string; parentId: string | null }) =>
      !isHiddenAdminSlug(p.slug) && !(p.parentId && hiddenIds.has(p.parentId))
  );
};

export const getPropertyBySlug = cache(async (slug: string) => {
  if (!hasDatabase) return null;
  try {
    return await prisma.property.findUnique({ where: { slug } });
  } catch {
    return null;
  }
});

/** Rooms belong to a group property (e.g., BnB rooms). */
export const getPropertyRooms = cache(async (parentId: string) => {
  if (!hasDatabase) return [];
  try {
    return await prisma.property.findMany({
      where: { parentId, isActive: true },
      orderBy: { order: "asc" },
    });
  } catch {
    return [];
  }
});

/**
 * Returns all visible sections whose slug starts with `{propertySlug}-`
 * but are not the hero/about/location/host sections (those are homepage sections).
 * Used to populate the per-property rooms page.
 */
export const getPropertyRoomSections = cache(async (propertySlug: string) => {
  if (!hasDatabase) return [];
  const EXCLUDED_SUFFIXES = ["-hero", "-about", "-location", "-host", "-gallery"];
  try {
    const sections = await prisma.section.findMany({
      where: {
        isVisible: true,
        slug: { startsWith: `${propertySlug}-` },
      },
      orderBy: { order: "asc" },
      include: { images: { orderBy: { order: "asc" } } },
    });
    return sections.filter(
      (section: { slug: string }) =>
        !EXCLUDED_SUFFIXES.some((suffix) => section.slug.endsWith(suffix))
    );
  } catch {
    return [];
  }
});

