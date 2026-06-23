"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function togglePropertyActive(id: string, isActive: boolean) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  // When toggling a group (BnB), also toggle all its child rooms
  const property = await prisma.property.findUnique({ where: { id } });
  if (!property) throw new Error("Not found");

  await prisma.property.update({ where: { id }, data: { isActive } });

  if (property.type === "group") {
    await prisma.property.updateMany({
      where: { parentId: id },
      data: { isActive },
    });
  }

  revalidatePath("/admin/properties");
  revalidatePath("/");
}

export async function updateProperty(
  id: string,
  data: {
    name?: string;
    icalUrls?: string[];
    nightlyRate?: number;
    minNights?: number;
    isActive?: boolean;
  }
) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  await prisma.property.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.icalUrls !== undefined && { icalUrls: JSON.stringify(data.icalUrls) }),
      ...(data.nightlyRate !== undefined && { nightlyRate: data.nightlyRate }),
      ...(data.minNights !== undefined && { minNights: data.minNights }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });

  revalidatePath("/admin/properties");
  revalidatePath("/");
}
