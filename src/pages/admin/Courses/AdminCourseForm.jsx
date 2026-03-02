import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchCourseById, createCourse, updateCourse } from "../../../api/courses.api";
import "./AdminCourseForm.css";

const LEVEL_OPTIONS    = ["beginner", "intermediate", "advanced"];
const CATEGORY_OPTIONS = ["Web Development", "Frontend", "Backend", "Data Science", "Design", "General"];
const MAT_TYPES        = ["video", "doc", "quiz"];

const EMPTY = {
  title: "", description: "", category: "General", level: "beginner",
  durationWeeks: "", durationHours: "", instructor: "", status: "active",
  price: "", thumbnailUrl: "", rating: "",
  materials: [],
};

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }

export default function AdminCourseForm() {
  const { courseId } = useParams();
  const navigate     = useNavigate();
  const isEdit       = !!courseId;

  const [form,    setForm]    = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");

  const [matTitle,    setMatTitle]    = useState("");
  const [matUrl,      setMatUrl]      = useState("");
  const [matType,     setMatType]     = useState("video");
  const [matDuration, setMatDuration] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    fetchCourseById(courseId)
      .then((data) => {
        setForm({
          title:         data.title || "",
          description:   data.description || "",
          category:      data.category || "General",
          level:         data.level || "beginner",
          durationWeeks: data.durationWeeks ?? "",
          durationHours: data.durationHours ?? "",
          instructor:    data.instructor || "",
          status:        data.status || "active",
          price:         data.price ?? "",
          thumbnailUrl:  data.thumbnailUrl || "",
          rating:        data.rating ?? "",
          materials:     Array.isArray(data.materials) ? data.materials : [],
        });
      })
      .catch(() => setError("Failed to load course"))
      .finally(() => setLoading(false));
  }, [courseId, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function addMaterial() {
    if (!matTitle.trim()) return;
    setForm((prev) => ({
      ...prev,
      materials: [
        ...prev.materials,
        { title: matTitle.trim(), url: matUrl.trim(), type: matType, duration: matDuration.trim() },
      ],
    }));
    setMatTitle(""); setMatUrl(""); setMatType("video"); setMatDuration("");
  }

  function removeMaterial(idx) {
    setForm((prev) => ({ ...prev, materials: prev.materials.filter((_, i) => i !== idx) }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) { setError("Title is required."); return; }

    const payload = {
      ...form,
      durationWeeks: form.durationWeeks ? Number(form.durationWeeks) : null,
      durationHours: form.durationHours ? Number(form.durationHours) : null,
      price:         form.price !== "" ? Number(form.price) : null,
      rating:        form.rating !== "" ? Number(form.rating) : null,
      thumbnailUrl:  form.thumbnailUrl || null,
    };
    setSaving(true);
    try {
      if (isEdit) {
        await updateCourse(courseId, payload);
        navigate(`/admin/courses/${courseId}`);
      } else {
        const res = await createCourse(payload);
        navigate(`/admin/courses/${res.id}`);
      }
    } catch (err) {
      setError(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="cfLoading">Loading course…</div>;

  return (
    <div className="cfPage">
      {/* ── Header ── */}
      <div className="cfHeader">
        <div>
          <div className="cfBreadcrumb">Admin / Courses / {isEdit ? "Edit" : "New"}</div>
          <h1 className="cfTitle">{isEdit ? "Edit Course" : "Create New Course"}</h1>
          <p className="cfSubtitle">{isEdit ? "Update course details below." : "Fill in the details to publish a new course."}</p>
        </div>
        <button type="button" className="cfBackBtn" onClick={() => navigate(-1)}>← Back</button>
      </div>

      <form onSubmit={handleSubmit}>
        {error && <div className="cfError">{error}</div>}

        <div className="cfBody">
          {/* Left column */}
          <div className="cfLeft">
            {/* Basic info */}
            <div className="card cfCard">
              <h2 className="cfCardTitle">Course Details</h2>

              <div className="cfGrid2">
                <div className="cfField">
                  <label className="cfLabel">Title *</label>
                  <input className="cfInput" name="title" value={form.title} onChange={handleChange} placeholder="e.g. React Fundamentals" required />
                </div>
                <div className="cfField">
                  <label className="cfLabel">Instructor</label>
                  <input className="cfInput" name="instructor" value={form.instructor} onChange={handleChange} placeholder="e.g. Jane Doe" />
                </div>
              </div>

              <div className="cfField">
                <label className="cfLabel">Description</label>
                <textarea className="cfInput cfTextarea" name="description" value={form.description} onChange={handleChange} rows={4} placeholder="Describe what students will learn…" />
              </div>

              <div className="cfGrid3">
                <div className="cfField">
                  <label className="cfLabel">Category</label>
                  <select className="cfInput cfSelect" name="category" value={form.category} onChange={handleChange}>
                    {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="cfField">
                  <label className="cfLabel">Level</label>
                  <select className="cfInput cfSelect" name="level" value={form.level} onChange={handleChange}>
                    {LEVEL_OPTIONS.map((l) => <option key={l} value={l}>{cap(l)}</option>)}
                  </select>
                </div>
                <div className="cfField">
                  <label className="cfLabel">Duration (weeks)</label>
                  <input className="cfInput" name="durationWeeks" type="number" min="1" value={form.durationWeeks} onChange={handleChange} placeholder="e.g. 8" />
                </div>
              </div>

              <div className="cfGrid3">
                <div className="cfField">
                  <label className="cfLabel">Duration (hours)</label>
                  <input className="cfInput" name="durationHours" type="number" min="1" value={form.durationHours} onChange={handleChange} placeholder="e.g. 40" />
                </div>
                <div className="cfField">
                  <label className="cfLabel">Price ($)</label>
                  <input className="cfInput" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} placeholder="0 = Free" />
                </div>
                <div className="cfField">
                  <label className="cfLabel">Rating (0–5)</label>
                  <input className="cfInput" name="rating" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={handleChange} placeholder="e.g. 4.5" />
                </div>
              </div>

              <div className="cfField">
                <label className="cfLabel">Thumbnail URL</label>
                <input className="cfInput" name="thumbnailUrl" value={form.thumbnailUrl} onChange={handleChange} placeholder="https://example.com/image.jpg (leave blank to use default)" />
              </div>

              <div className="cfField">
                <label className="cfLabel">Status</label>
                <select className="cfInput cfSelect" name="status" value={form.status} onChange={handleChange}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            {/* Materials */}
            <div className="card cfCard">
              <h2 className="cfCardTitle">Course Materials</h2>

              <div className="cfMatAdd">
                <div className="cfField" style={{ flex: 2 }}>
                  <label className="cfLabel">Material Title</label>
                  <input className="cfInput" value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder="e.g. Intro to React" />
                </div>
                <div className="cfField" style={{ flex: 1 }}>
                  <label className="cfLabel">Type</label>
                  <select className="cfInput cfSelect" value={matType} onChange={(e) => setMatType(e.target.value)}>
                    {MAT_TYPES.map((t) => <option key={t} value={t}>{cap(t)}</option>)}
                  </select>
                </div>
                <div className="cfField" style={{ flex: 1 }}>
                  <label className="cfLabel">Duration</label>
                  <input className="cfInput" value={matDuration} onChange={(e) => setMatDuration(e.target.value)} placeholder="e.g. 15 min" />
                </div>
                <div className="cfField" style={{ flex: 2 }}>
                  <label className="cfLabel">URL (optional)</label>
                  <input className="cfInput" value={matUrl} onChange={(e) => setMatUrl(e.target.value)} placeholder="https://…" />
                </div>
                <button type="button" className="cfAddMatBtn" onClick={addMaterial}>Add</button>
              </div>

              {form.materials.length > 0 && (
                <table className="table cfMatTable">
                  <thead>
                    <tr><th>#</th><th>Title</th><th>Type</th><th>Duration</th><th>URL</th><th></th></tr>
                  </thead>
                  <tbody>
                    {form.materials.map((m, i) => (
                      <tr key={i}>
                        <td className="cfMatNum">{i + 1}</td>
                        <td>{m.title}</td>
                        <td><span className="cfTypePill">{m.type}</span></td>
                        <td>{m.duration || "—"}</td>
                        <td className="cfUrlCell">{m.url ? <a href={m.url} target="_blank" rel="noreferrer">{m.url}</a> : "—"}</td>
                        <td><button type="button" className="cfRemoveBtn" onClick={() => removeMaterial(i)}>Remove</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {form.materials.length === 0 && (
                <div className="cfNoMat">No materials added yet. Use the form above to add lessons, quizzes, and docs.</div>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <div className="cfRight">
            <div className="card cfCard cfSummaryCard">
              <h2 className="cfCardTitle">Summary</h2>
              <div className="cfSummaryRow">
                <span className="cfSummaryLabel">Category</span>
                <span className="cfSummaryVal">{form.category || "—"}</span>
              </div>
              <div className="cfSummaryRow">
                <span className="cfSummaryLabel">Level</span>
                <span className="cfSummaryVal">{cap(form.level) || "—"}</span>
              </div>
              <div className="cfSummaryRow">
                <span className="cfSummaryLabel">Duration</span>
                <span className="cfSummaryVal">
                  {form.durationWeeks ? `${form.durationWeeks} wks` : ""}
                  {form.durationWeeks && form.durationHours ? " / " : ""}
                  {form.durationHours ? `${form.durationHours} hrs` : ""}
                  {!form.durationWeeks && !form.durationHours ? "—" : ""}
                </span>
              </div>
              <div className="cfSummaryRow">
                <span className="cfSummaryLabel">Price</span>
                <span className="cfSummaryVal">{form.price !== "" ? `$${Number(form.price).toFixed(2)}` : "Free"}</span>
              </div>
              <div className="cfSummaryRow">
                <span className="cfSummaryLabel">Rating</span>
                <span className="cfSummaryVal">{form.rating !== "" ? `★ ${form.rating}` : "—"}</span>
              </div>
              <div className="cfSummaryRow">
                <span className="cfSummaryLabel">Materials</span>
                <span className="cfSummaryVal">{form.materials.length} item{form.materials.length !== 1 ? "s" : ""}</span>
              </div>
              <div className="cfSummaryRow">
                <span className="cfSummaryLabel">Status</span>
                <span className={`badge badge${cap(form.status)}`}>{form.status}</span>
              </div>
            </div>

            <div className="cfActions">
              <button type="submit" className="cfSubmitBtn" disabled={saving}>
                {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Course"}
              </button>
              <button type="button" className="cfCancelBtn" onClick={() => navigate(-1)}>Cancel</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
