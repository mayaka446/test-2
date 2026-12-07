import { prisma } from "@/lib/prisma";

type Session = { id: string; role: string; schoolId: string };

// Returns the course only if this user may manage it: admins, or the teacher it's assigned to.
export async function assignmentForUser(session: Session, assignmentId: string) {
  const assignment = await prisma.teachingAssignment.findFirst({
    where: { id: assignmentId, schoolId: session.schoolId },
    include: { subject: true, staff: { select: { userId: true } } },
  });
  if (!assignment) return null;
  if (session.role === "ADMIN") return assignment;
  if (session.role === "TEACHER" && assignment.staff.userId === session.id) return assignment;
  return null;
}

// Returns the module only if this user may manage its course.
export async function moduleForUser(session: Session, moduleId: string) {
  const mod = await prisma.lessonModule.findUnique({ where: { id: moduleId } });
  if (!mod) return null;
  return (await assignmentForUser(session, mod.assignmentId)) ? mod : null;
}

// Returns the lesson item only if this user may manage its course.
export async function itemForUser(session: Session, itemId: string) {
  const item = await prisma.lessonItem.findUnique({ where: { id: itemId } });
  if (!item) return null;
  return (await moduleForUser(session, item.moduleId)) ? item : null;
}
