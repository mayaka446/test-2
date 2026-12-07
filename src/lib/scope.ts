import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";

type Session = SessionUser & { schoolId: string };

// The curriculum and grade pairs a teacher is assigned to.
export async function teacherGradePairs(session: Session) {
  const staff = await prisma.staff.findFirst({
    where: { userId: session.id, schoolId: session.schoolId },
    select: { id: true },
  });
  if (!staff) return [];
  const rows = await prisma.teachingAssignment.findMany({
    where: { staffId: staff.id },
    select: { curriculum: true, grade: true },
  });
  return rows.map((r) => ({ curriculum: r.curriculum, grade: r.grade }));
}

// Students this user may see:
// admin and bursar: everyone in the school
// teacher: only students in the grades they are assigned to
// student: only their own record
export async function studentWhere(session: Session) {
  const base = { schoolId: session.schoolId };
  if (session.role === "ADMIN" || session.role === "BURSAR") return base;
  if (session.role === "STUDENT") return { ...base, userId: session.id };
  if (session.role === "TEACHER") {
    const pairs = await teacherGradePairs(session);
    if (!pairs.length) return { ...base, id: "none" };
    return { ...base, OR: pairs };
  }
  return { ...base, id: "none" };
}

// Staff this user may see: admin sees everyone, everyone else sees only their own profile.
export function staffWhere(session: Session) {
  const base = { schoolId: session.schoolId };
  if (session.role === "ADMIN") return base;
  return { ...base, userId: session.id };
}
