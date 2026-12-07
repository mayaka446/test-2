import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { assignmentForUser } from "@/lib/courses";
import CourseClient from "./course-client";
export const dynamic = "force-dynamic";

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(["ADMIN", "TEACHER"]);
  const { id } = await params;
  const course = await assignmentForUser(user as any, id);
  if (!course) notFound();
  const modules = await prisma.lessonModule.findMany({
    where: { assignmentId: id },
    orderBy: { position: "asc" },
    include: { items: { orderBy: { position: "asc" } } },
  });
  const data = {
    id,
    title: course.subject.name,
    meta: `${course.curriculum === "CBC" ? "CBC" : "Cambridge"} · ${course.grade}`,
    modules: modules.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description || "",
      term: m.term || "",
      items: m.items.map((i) => ({ id: i.id, kind: i.kind, title: i.title, body: i.body || "", url: i.url || "" })),
    })),
  };
  return (
    <Shell>
      <div className="content">
        <div className="eyebrow">COURSE</div>
        <h1>{data.title}</h1>
        <p className="sub">{data.meta}</p>
        <CourseClient course={data} />
      </div>
    </Shell>
  );
}
