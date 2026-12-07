import Shell from "@/components/Shell";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
export const dynamic = "force-dynamic";

export default async function StudentHome() {
  const user = await requireRole(["STUDENT"]);
  const student = await prisma.student.findFirst({
    where: { userId: user.id, schoolId: user.schoolId },
  });
  const presentDays = student
    ? await prisma.studentAttendance.count({ where: { studentId: student.id, status: "PRESENT" } })
    : 0;
  const resultCount = student
    ? await prisma.result.count({ where: { studentId: student.id } })
    : 0;

  return (
    <Shell>
      <div className="content">
        <div className="eyebrow">STUDENT PORTAL</div>
        <h1>Welcome, {user.name.split(" ")[0]}</h1>
        {!student ? (
          <div className="panel"><p className="sub">Your login is not linked to a student profile yet. Ask the school office to link it.</p></div>
        ) : (
          <>
            <div className="grid">
              <div className="stat"><div className="stat-label">My class</div><div className="stat-value">{student.grade}</div><div className="stat-foot">{student.curriculum === "CBC" ? "CBC" : "Cambridge"}</div></div>
              <div className="stat"><div className="stat-label">Days present</div><div className="stat-value">{presentDays}</div></div>
              <div className="stat"><div className="stat-label">Results recorded</div><div className="stat-value">{resultCount}</div></div>
            </div>
            <div className="panel">
              <h2>My admission</h2>
              <p className="sub">Admission number: {student.admissionNo}</p>
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}
