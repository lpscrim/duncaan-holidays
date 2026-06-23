"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateSectionText(
  slug: string,
  data: {
    title?: string;
    subtitle?: string;
    description?: string;
    metadata?: string;
  }
) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  await prisma.section.update({
    where: { slug },
    data,
  });

  revalidatePath("/", "layout");
}

export async function toggleSectionVisibility(slug: string, isVisible: boolean) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  await prisma.section.update({
    where: { slug },
    data: { isVisible },
  });

  revalidatePath("/", "layout");
}
