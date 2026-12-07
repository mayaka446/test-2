"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {readPhotoFile} from "@/lib/photo";

type Item = { id: string; kind: string; title: string; body: string; url: string };
type Mod = { id: string; title: string; description: string; term: string; items: Item[] };
const KINDS = [["TEXT", "Lesson note"], ["IMAGE", "Image"], ["VIDEO", "Video link"], ["LINK", "External link"]];

async function send(url: string, method: string, body?: any) {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, error: j.error as string | undefined };
}

function ItemForm({ moduleId, onMessage, onDone }: { moduleId: string; onMessage: (m: string) => void; onDone: () => void }) {
  const [kind, setKind] = useState("TEXT");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data: Record<string, any> = Object.fromEntries(new FormData(form));
    const file = data.image as File | undefined;
    delete data.image;
    setSaving(true);
    try {
      const payload: any = { kind, title: data.title, body: data.body, url: data.url };
      if (kind === "IMAGE") {
        if (!file || file.size === 0) { onMessage("Choose an image to upload"); return; }
        payload.url = await readPhotoFile(file);
      }
      const res = await send(`/api/modules/${moduleId}`, "POST", payload);
      if (res.ok) { form.reset(); setKind("TEXT"); onMessage(""); onDone(); }
      else onMessage(res.error || "Could not add this item.");
    } catch (err: any) {
      onMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} style={{ marginTop: 12, padding: 12, border: "1px dashed #cbd5e1", borderRadius: 10 }}>
      <div className="form-grid">
        <div className="field"><label>Type</label>
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="field"><label>Title</label><input name="title" required /></div>
        {kind === "TEXT" && <div className="field" style={{ gridColumn: "1 / -1" }}><label>Lesson text</label><textarea name="body" rows={6} required /></div>}
        {kind === "IMAGE" && <div className="field"><label>Image</label><input name="image" type="file" accept="image/*" required /></div>}
        {(kind === "VIDEO" || kind === "LINK") && <div className="field"><label>Link (https://…)</label><input name="url" type="url" required /></div>}
      </div>
      <div className="actions"><button className="btn" disabled={saving}>{saving ? "Adding…" : "Add to this unit"}</button></div>
    </form>
  );
}

export default function CourseClient({ course }: { course: { id: string; modules: Mod[] } }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");

  async function addModule(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const res = await send(`/api/courses/${course.id}`, "POST", data);
    if (res.ok) { form.reset(); setMsg(""); router.refresh(); }
    else setMsg(res.error || "Could not add the unit.");
  }

  async function deleteModule(m: Mod) {
    if (!confirm(`Delete the unit "${m.title}" and everything in it?`)) return;
    const res = await send(`/api/modules/${m.id}`, "DELETE");
    if (res.ok) router.refresh(); else setMsg(res.error || "Could not delete.");
  }

  async function deleteItem(i: Item) {
    if (!confirm(`Delete "${i.title}"?`)) return;
    const res = await send(`/api/items/${i.id}`, "DELETE");
    if (res.ok) router.refresh(); else setMsg(res.error || "Could not delete.");
  }

  return (
    <>
      <div className="panel" style={{ marginBottom: 16 }}>
        <h2>Add a unit</h2>
        <p className="sub">Units organise the year, for example "Term 1: Introduction to Business".</p>
        <form onSubmit={addModule}>
          <div className="form-grid">
            <div className="field"><label>Unit title</label><input name="title" required /></div>
            <div className="field"><label>Term</label><select name="term" defaultValue=""><option value="">Not set</option><option>Term 1</option><option>Term 2</option><option>Term 3</option></select></div>
            <div className="field" style={{ gridColumn: "1 / -1" }}><label>Description (optional)</label><input name="description" /></div>
          </div>
          <div className="actions"><button className="btn">Add unit</button></div>
        </form>
      </div>

      {msg && <p className="sub">{msg}</p>}

      {course.modules.length === 0 && <div className="panel"><p className="sub">No units yet. Add your first unit above.</p></div>}

      {course.modules.map((m) => (
        <div className="panel" key={m.id} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2>{m.title}</h2>
              <p className="sub">{[m.term, m.description].filter(Boolean).join(" · ")}</p>
            </div>
            <button type="button" className="btn secondary" onClick={() => deleteModule(m)}>Delete unit</button>
          </div>

          {m.items.map((i) => (
            <div key={i.id} style={{ borderTop: "1px solid #eef1f5", padding: "12px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{i.title}</strong>
                <button type="button" className="btn secondary" onClick={() => deleteItem(i)}>Delete</button>
              </div>
              <span className="pill">{KINDS.find(([v]) => v === i.kind)?.[1] || i.kind}</span>
              {i.kind === "TEXT" && <p style={{ whiteSpace: "pre-wrap", marginTop: 8 }}>{i.body}</p>}
              {i.kind === "IMAGE" && i.url && <img src={i.url} alt={i.title} style={{ maxWidth: "100%", borderRadius: 10, marginTop: 8 }} />}
              {(i.kind === "VIDEO" || i.kind === "LINK") && <p style={{ marginTop: 8 }}><a href={i.url} target="_blank" rel="noopener noreferrer">{i.url}</a></p>}
            </div>
          ))}

          <ItemForm moduleId={m.id} onMessage={setMsg} onDone={() => router.refresh()} />
        </div>
      ))}
    </>
  );
}
