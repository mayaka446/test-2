import Link from "next/link";
import Shell from "@/components/Shell";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
export const dynamic = "force-dynamic";

export default async function Courses() {
  const user = await requireRole(["ADMIN", "TEACHER"]);
  const where: any = { schoolId: user.schoolId };
  if (user.role === "TEACHER") {
    const staff = await prisma.staff.findFirst({ where: { userId: user.id, schoolId: user.schoolId }, select: { id: true } });
    where.staffId = staff?.id ?? "none";
  }
  const courses = await prisma.teachingAssignment.findMany({
    where,
    include: { subject: true, modules: { select: { id: true } } },
    orderBy: [{ curriculum: "asc" }, { grade: "asc" }],
  });
  return (
    <Shell>
      <div className="content">
        <div className="eyebrow">TEACHING</div>
        <h1>My courses</h1>
        <p className="sub">Open a course to plan its units and add lesson notes, images, videos and links.</p>
        {courses.length ? (
          <div className="grid">
            {courses.map((c) => (
              <Link key={c.id} href={`/courses/${c.id}`} className="module">
                <strong>{c.subject.name}</strong>
                <span>{c.curriculum === "CBC" ? "CBC" : "Cambridge"} · {c.grade}</span>
                <span>{c.modules.length} unit{c.modules.length === 1 ? "" : "s"}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="panel"><p className="sub">No courses assigned yet. Ask the admin to assign your courses.</p></div>
        )}
      </div>
    </Shell>
  );
}
