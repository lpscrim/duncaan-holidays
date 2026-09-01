import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { sectionIds?: string[] };
  const sectionIds = body.sectionIds ?? [];

  if (!Array.isArray(sectionIds) || sectionIds.length === 0) {
    return NextResponse.json({ error: "No section ids provided" }, { status: 400 });
  }

  await Promise.all(
    sectionIds.map((sectionId, index) =>
      prisma.section.update({
        where: { id: sectionId },
        data: { order: index },
      })
    )
  );

  revalidatePath("/admin/sections");
  revalidatePath("/");

  return NextResponse.json({ success: true });
}
