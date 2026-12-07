import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { itemForUser } from "@/lib/courses";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole(["ADMIN", "TEACHER"]);
    const { id } = await params;
    const item = await itemForUser(user as any, id);
    if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });
    await prisma.lessonItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete the item." }, { status: 400 });
  }
}
