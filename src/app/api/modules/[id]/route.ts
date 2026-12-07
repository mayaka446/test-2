import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { moduleForUser } from "@/lib/courses";
import { validatePhoto, PhotoError } from "@/lib/photo";

const schema = z.object({
  kind: z.enum(["TEXT", "IMAGE", "VIDEO", "LINK"]),
  title: z.string().min(1),
  body: z.string().optional(),
  url: z.string().optional(),
});

// Adds a lesson item to a module: text note, image, video link, or external link.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole(["ADMIN", "TEACHER"]);
    const { id } = await params;
    const body = schema.parse(await req.json());
    const mod = await moduleForUser(user as any, id);
    if (!mod) return NextResponse.json({ error: "Module not found" }, { status: 404 });

    let url: string | null = null;
    let text: string | null = null;
    if (body.kind === "TEXT") {
      if (!body.body?.trim()) return NextResponse.json({ error: "Write the lesson text first" }, { status: 400 });
      text = body.body.slice(0, 20000);
    } else if (body.kind === "IMAGE") {
      url = validatePhoto(body.url) ?? null;
      if (!url) return NextResponse.json({ error: "Choose an image to upload" }, { status: 400 });
    } else {
      if (!body.url || !/^https?:\/\//i.test(body.url.trim())) {
        return NextResponse.json({ error: "Paste a full link starting with https://" }, { status: 400 });
      }
      url = body.url.trim();
    }

    const count = await prisma.lessonItem.count({ where: { moduleId: id } });
    const item = await prisma.lessonItem.create({
      data: { moduleId: id, schoolId: user.schoolId, kind: body.kind, title: body.title, body: text, url, position: count + 1 },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (e: any) {
    if (e instanceof PhotoError) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: "Could not add this item." }, { status: 400 });
  }
}

// Deletes a module and everything in it.
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole(["ADMIN", "TEACHER"]);
    const { id } = await params;
    const mod = await moduleForUser(user as any, id);
    if (!mod) return NextResponse.json({ error: "Module not found" }, { status: 404 });
    await prisma.lessonModule.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete the module." }, { status: 400 });
  }
}
