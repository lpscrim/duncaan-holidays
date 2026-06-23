"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateSiteConfig(data: Record<string, string>) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  for (const [key, value] of Object.entries(data)) {
    await prisma.siteConfig.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  revalidatePath("/", "layout");
}
