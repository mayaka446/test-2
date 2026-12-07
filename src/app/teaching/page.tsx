import Shell from "@/components/Shell";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import TeachingClient from "./teaching-client";
export const dynamic = "force-dynamic";

export default async function Teaching() {
  const user = await requireRole(["ADMIN"]);
  const [staff, subjects, assignments] = await Promise.all([
    prisma.staff.findMany({ where: { schoolId: user.schoolId }, orderBy: { name: "asc" }, select: { id: true, name: true, jobTitle: true } }),
    prisma.subject.findMany({ where: { schoolId: user.schoolId }, orderBy: { name: "asc" }, select: { id: true, name: true, curriculum: true } }),
    prisma.teachingAssignment.findMany({
      where: { schoolId: user.schoolId },
      include: { staff: { select: { name: true } }, subject: { select: { name: true } } },
      orderBy: [{ curriculum: "asc" }, { grade: "asc" }],
    }),
  ]);
  const rows = assignments.map((a) => ({
    id: a.id,
    teacher: a.staff.name,
    subject: a.subject.name,
    curriculum: a.curriculum,
    grade: a.grade,
  }));
  return (
    <Shell>
      <div className="content">
        <div className="eyebrow">ADMIN</div>
        <h1>Teachers and courses</h1>
        <p className="sub">Assign each teacher to a subject and grade. The teacher sees the course in their portal.</p>
        <TeachingClient staff={staff} subjects={subjects} rows={rows} />
      </div>
    </Shell>
  );
}
