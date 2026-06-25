"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createSection(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  const name = (formData.get("name") as string).trim();
  const slug = (formData.get("slug") as string).trim().toLowerCase().replace(/\s+/g, "-");

  if (!name || !slug) throw new Error("Name and slug are required");

  await prisma.section.create({
    data: { name, slug },
  });

  revalidatePath("/admin/sections");
  redirect(`/admin/sections/${slug}`);
}

export async function deleteSection(slug: string) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  await prisma.section.delete({ where: { slug } });

  revalidatePath("/admin/sections");
  redirect("/admin/sections");
}
