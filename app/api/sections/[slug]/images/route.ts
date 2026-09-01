import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

// GET /api/sections/[slug]/images - list images for a section
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const section = await prisma.section.findUnique({
    where: { slug },
    include: { images: { orderBy: { order: "asc" } } },
  });
  if (!section) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(section.images);
}

// POST /api/sections/[slug]/images - add a new image after Cloudinary upload
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  const section = await prisma.section.findUnique({ where: { slug } });
  if (!section) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json() as {
    publicId: string;
    url: string;
    alt?: string;
    width?: number;
    height?: number;
    resourceType?: string;
  };

  const imageCount = await prisma.image.count({ where: { sectionId: section.id } });

  const image = await prisma.image.create({
    data: {
      publicId: body.publicId,
      url: body.url,
      alt: body.alt ?? "",
      width: body.width ?? 0,
      height: body.height ?? 0,
      resourceType: body.resourceType ?? "image",
      order: imageCount,
      sectionId: section.id,
    },
  });

  revalidatePath("/admin/sections");
  revalidatePath(`/admin/sections/${slug}`);
  revalidatePath("/");

  return NextResponse.json(image, { status: 201 });
}
