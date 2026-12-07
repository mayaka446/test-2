import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { isValidGrade } from "@/lib/grades";

const schema = z.object({
  staffId: z.string().min(1),
  subjectId: z.string().min(1),
  grade: z.string().min(1),
});

// Links a teacher to a subject for one grade. The curriculum comes from the subject.
export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["ADMIN"]);
    const body = schema.parse(await req.json());
    const [staff, subject] = await Promise.all([
      prisma.staff.findFirst({ where: { id: body.staffId, schoolId: user.schoolId } }),
      prisma.subject.findFirst({ where: { id: body.subjectId, schoolId: user.schoolId } }),
    ]);
    if (!staff) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    if (!subject) return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    if (!isValidGrade(subject.curriculum, body.grade)) {
      return NextResponse.json({ error: "That grade does not belong to this subject's curriculum" }, { status: 400 });
    }
    const row = await prisma.teachingAssignment.create({
      data: {
        staffId: staff.id,
        subjectId: subject.id,
        curriculum: subject.curriculum,
        grade: body.grade,
        schoolId: user.schoolId,
      },
    });
    return NextResponse.json(row, { status: 201 });
  } catch (e: any) {
    if (e?.code === "P2002") {
      return NextResponse.json({ error: "This teacher is already assigned this subject for that grade" }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not assign the teacher." }, { status: 400 });
  }
}
