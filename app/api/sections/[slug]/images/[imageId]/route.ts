import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { v2 as cloudinary } from "cloudinary";
import { NextRequest, NextResponse } from "next/server";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// DELETE /api/sections/[slug]/images/[imageId]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string; imageId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug, imageId } = await params;
  const image = await prisma.image.findUnique({ where: { id: imageId } });
  if (!image) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Delete from Cloudinary
  await cloudinary.uploader.destroy(image.publicId);

  // Delete from DB
  await prisma.image.delete({ where: { id: imageId } });

  revalidatePath("/admin/sections");
  revalidatePath(`/admin/sections/${slug}`);
  revalidatePath("/");

  return NextResponse.json({ success: true });
}

// PATCH /api/sections/[slug]/images/[imageId] - update alt text
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; imageId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug, imageId } = await params;
  const body = await req.json() as { alt?: string; order?: number };

  const image = await prisma.image.update({
    where: { id: imageId },
    data: {
      ...(body.alt !== undefined && { alt: body.alt }),
      ...(body.order !== undefined && { order: body.order }),
    },
  });

  revalidatePath("/admin/sections");
  revalidatePath(`/admin/sections/${slug}`);
  revalidatePath("/");

  return NextResponse.json(image);
}
