"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

function getLockedAdminEmails() {
  const raw = process.env.LOCKED_ADMIN_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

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

export async function changeAdminPassword(data: {
  currentPassword: string;
  newPassword: string;
}) {
  const session = await auth();
  if (!session?.user?.email) {
    return { success: false, error: "Unauthorized" };
  }

  const protectedAdminEmails = getLockedAdminEmails();
  if (protectedAdminEmails.has(session.user.email.toLowerCase())) {
    return {
      success: false,
      error: "This account password is protected and cannot be changed from the admin UI.",
    };
  }

  const trimmedCurrent = data.currentPassword.trim();
  const trimmedNew = data.newPassword.trim();

  if (!trimmedCurrent || !trimmedNew) {
    return { success: false, error: "Both current and new passwords are required." };
  }

  if (trimmedNew.length < 8) {
    return { success: false, error: "New password must be at least 8 characters long." };
  }

  const user = await prisma.adminUser.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return { success: false, error: "Admin user not found." };
  }

  const currentMatches = await bcrypt.compare(trimmedCurrent, user.password);
  if (!currentMatches) {
    return { success: false, error: "Current password is incorrect." };
  }

  const hashed = await bcrypt.hash(trimmedNew, 12);
  await prisma.adminUser.update({
    where: { id: user.id },
    data: { password: hashed },
  });

  return { success: true };
}
