"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {gradesFor} from "@/lib/grades";

type Staff = { id: string; name: string; jobTitle: string };
type Subject = { id: string; name: string; curriculum: string };
type Row = { id: string; teacher: string; subject: string; curriculum: string; grade: string };

const curriculumLabel = (c: string) => (c === "CBC" ? "CBC" : "Cambridge");

export default function TeachingClient({ staff, subjects, rows }: { staff: Staff[]; subjects: Subject[]; rows: Row[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [grade, setGrade] = useState("");
  const [seeding, setSeeding] = useState(false);
  const subject = subjects.find((s) => s.id === subjectId);
  const grades = subject ? gradesFor(subject.curriculum) : [];

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const r = await fetch("/api/teaching-assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      setMsg("Teacher assigned to the course.");
      form.reset();
      setSubjectId("");
      setGrade("");
      router.refresh();
    } else {
      setMsg(j.error || "Could not assign the teacher.");
    }
  }

  async function remove(row: Row) {
    if (!confirm(`Remove ${row.teacher} from ${row.subject} (${row.grade})? This also deletes that course's units and lesson items.`)) return;
    const r = await fetch(`/api/teaching-assignments/${row.id}`, { method: "DELETE" });
    const j = await r.json().catch(() => ({}));
    if (r.ok) router.refresh();
    else setMsg(j.error || "Could not remove the assignment.");
  }

  async function seed() {
    setSeeding(true);
    setMsg("");
    const r = await fetch("/api/subjects/seed", { method: "POST" });
    const j = await r.json().catch(() => ({}));
    setSeeding(false);
    setMsg(r.ok ? `Subjects loaded: ${j.created} new.` : j.error || "Could not load subjects.");
    router.refresh();
  }

  return (
    <>
      <div className="panel" style={{ marginBottom: 16 }}>
        <h2>Subjects</h2>
        <p className="sub">{subjects.length} subjects in the system.</p>
        <button type="button" className="btn" onClick={seed} disabled={seeding}>
          {seeding ? "Loading…" : "Load standard CBC and Cambridge subjects"}
        </button>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <h2>Assign a teacher to a course</h2>
        <form onSubmit={save}>
          <div className="form-grid">
            <div className="field">
              <label>Teacher</label>
              <select name="staffId" required defaultValue="">
                <option value="" disabled>Select teacher</option>
                {staff.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.jobTitle}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Subject</label>
              <select name="subjectId" required value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setGrade(""); }}>
                <option value="" disabled>Select subject</option>
                {["CBC", "CAMBRIDGE"].map((c) => (
                  <optgroup key={c} label={curriculumLabel(c)}>
                    {subjects.filter((s) => s.curriculum === c).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Grade / Level</label>
              <select name="grade" required value={grade} disabled={!subject} onChange={(e) => setGrade(e.target.value)}>
                <option value="" disabled>{subject ? "Select grade" : "Choose a subject first"}</option>
                {grades.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div className="actions"><button className="btn">Assign teacher</button></div>
          {msg && <p className="sub">{msg}</p>}
        </form>
      </div>

      <div className="panel">
        <h2>Current assignments</h2>
        <table className="table">
          <thead><tr><th>Teacher</th><th>Subject</th><th>Curriculum</th><th>Grade</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.teacher}</td>
                <td>{r.subject}</td>
                <td>{curriculumLabel(r.curriculum)}</td>
                <td>{r.grade}</td>
                <td><button type="button" className="btn secondary" onClick={() => remove(r)}>Remove</button></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5}>No teachers assigned yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
