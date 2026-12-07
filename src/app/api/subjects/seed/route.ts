import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { STANDARD_SUBJECTS, subjectCode } from "@/lib/subjects";

export async function POST() {
  try {
    const user = await requireRole(["ADMIN"]);
    if (!user.schoolId) return NextResponse.json({ error: "No school linked to this account" }, { status: 400 });
    const school = await prisma.school.findUnique({ where: { id: user.schoolId }, select: { slug: true } });
    if (!school) return NextResponse.json({ error: "School not found" }, { status: 400 });

    let created = 0;
    for (const s of STANDARD_SUBJECTS) {
      const code = subjectCode(school.slug, s.curriculum, s.name);
      const existing = await prisma.subject.findUnique({ where: { code } });
      if (!existing) {
        await prisma.subject.create({
          data: { code, name: s.name, curriculum: s.curriculum, schoolId: user.schoolId },
        });
        created++;
      }
    }
    return NextResponse.json({ created });
  } catch {
    return NextResponse.json({ error: "Could not load the subjects." }, { status: 400 });
  }
}
