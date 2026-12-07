import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole(["ADMIN"]);
    const { id } = await params;
    const row = await prisma.teachingAssignment.findFirst({ where: { id, schoolId: user.schoolId } });
    if (!row) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    await prisma.teachingAssignment.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not remove the assignment." }, { status: 400 });
  }
}
