import Shell from "@/components/Shell";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { teacherGradePairs } from "@/lib/scope";
export const dynamic = "force-dynamic";

export default async function TeacherHome() {
  const user = await requireRole(["TEACHER"]);
  const staff = await prisma.staff.findFirst({
    where: { userId: user.id, schoolId: user.schoolId },
    select: { id: true },
  });
  const assignments = staff
    ? await prisma.teachingAssignment.findMany({
        where: { staffId: staff.id },
        include: { subject: true },
        orderBy: [{ curriculum: "asc" }, { grade: "asc" }],
      })
    : [];
  const pairs = await teacherGradePairs(user as any);
  const myStudents = pairs.length
    ? await prisma.student.count({
        where: { schoolId: user.schoolId, active: true, OR: pairs as any },
      })
    : 0;

  return (
    <Shell>
      <div className="content">
        <div className="eyebrow">TEACHERS PORTAL</div>
        <h1>Welcome, {user.name.split(" ")[0]}</h1>
        <p className="sub">Your courses and the students in them.</p>
        <div className="grid">
          <div className="stat"><div className="stat-label">My courses</div><div className="stat-value">{assignments.length}</div></div>
          <div className="stat"><div className="stat-label">My students</div><div className="stat-value">{myStudents}</div><div className="stat-foot">In the grades you teach</div></div>
        </div>
        {!staff && (
          <div className="panel"><p className="sub">Your login is not linked to a staff profile yet. Ask the school admin to link it.</p></div>
        )}
        <div className="panel">
          <h2>My courses</h2>
          {assignments.length ? (
            <div className="grid">
              {assignments.map((a) => (
                <div key={a.id} className="module">
                  <strong>{a.subject.name}</strong>
                  <span>{a.curriculum === "CBC" ? "CBC" : "Cambridge"} · {a.grade}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="sub">No courses assigned yet. The admin assigns your courses.</p>
          )}
        </div>
      </div>
    </Shell>
  );
}
