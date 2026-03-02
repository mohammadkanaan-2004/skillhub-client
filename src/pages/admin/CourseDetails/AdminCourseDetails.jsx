import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageHeader    from "../../../components/common/PageHeader/PageHeader";
import Tabs          from "../../../components/common/Tabs/Tabs";
import PrimaryButton from "../../../components/common/PrimaryButton/PrimaryButton";
import EnrolledStudentsTable from "../../../components/admin/EnrolledStudentsTable/EnrolledStudentsTable";
import { fetchCourseById }   from "../../../api/courses.api";
import { fetchEnrollments, deleteEnrollment } from "../../../api/enrollments.api";
import "./AdminCourseDetails.css";

const TABS = [
  { key: "overview",  label: "Overview" },
  { key: "students",  label: "Students" },
  { key: "materials", label: "Materials" },
];

function AdminCourseDetails() {
  const { courseId } = useParams();
  const navigate     = useNavigate();

  const [course,      setCourse]      = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [activeTab,   setActiveTab]   = useState("overview");
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const [courseData, enrData] = await Promise.all([
          fetchCourseById(courseId),
          fetchEnrollments(`?courseId=${encodeURIComponent(courseId)}`),
        ]);
        if (!isMounted) return;
        setCourse(courseData);
        setEnrollments(Array.isArray(enrData) ? enrData : []);
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();
    return () => { isMounted = false; };
  }, [courseId]);

  async function handleRemoveEnrollment(id) {
    if (!window.confirm("Remove this student from the course?")) return;
    try {
      await deleteEnrollment(id);
      setEnrollments((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <div className="page muted">Loading course details...</div>;
  if (!course) return <div className="page muted">Course not found.</div>;

  return (
    <div>
      <div className="detailsHeader">
        <PageHeader
          breadcrumb="Admin / Courses / Detail"
          title={course.title}
          subtitle={`${course.category} · ${course.level} · ${course.durationWeeks ?? "?"} weeks`}
        />
        <div className="detailsActions">
          <PrimaryButton variant="secondary" onClick={() => navigate(`/admin/courses/${courseId}/edit`)}>Edit Course</PrimaryButton>
          <PrimaryButton variant="secondary" onClick={() => navigate("/admin/courses")}>← All Courses</PrimaryButton>
        </div>
      </div>

      <div className="section">
        <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

        {activeTab === "overview" && (
          <div className="card">
            <div className="overviewGrid">
              <div><span className="oLabel">Description</span><p className="oValue">{course.description || "No description."}</p></div>
              <div><span className="oLabel">Instructor</span><p className="oValue">{course.instructor || "—"}</p></div>
              <div><span className="oLabel">Category</span><p className="oValue">{course.category || "—"}</p></div>
              <div><span className="oLabel">Level</span><p className="oValue" style={{ textTransform: "capitalize" }}>{course.level}</p></div>
              <div><span className="oLabel">Duration</span><p className="oValue">
                {[course.durationWeeks ? `${course.durationWeeks} wks` : null, course.durationHours ? `${course.durationHours} hrs` : null].filter(Boolean).join(" / ") || "—"}
              </p></div>
              <div><span className="oLabel">Price</span><p className="oValue">{course.price > 0 ? `$${Number(course.price).toFixed(2)}` : "Free"}</p></div>
              <div><span className="oLabel">Rating</span><p className="oValue">{course.rating ? `★ ${Number(course.rating).toFixed(1)}` : "—"}</p></div>
              <div><span className="oLabel">Status</span><p className="oValue"><span className={`badge badge${cap(course.status)}`}>{course.status}</span></p></div>
              <div><span className="oLabel">Enrolled Students</span><p className="oValue">{enrollments.length}</p></div>
              <div><span className="oLabel">Created</span><p className="oValue">{course.createdAt || "—"}</p></div>
            </div>
          </div>
        )}

        {activeTab === "students" && (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <EnrolledStudentsTable enrollments={enrollments} onRemove={handleRemoveEnrollment} />
          </div>
        )}

        {activeTab === "materials" && (
          <div className="card">
            {!course.materials?.length ? (
              <div className="emptyState">No materials added yet. <button className="sectionLink" onClick={() => navigate(`/admin/courses/${courseId}/edit`)}>Add materials →</button></div>
            ) : (
              <table className="table">
                <thead><tr><th>#</th><th>Title</th><th>Type</th><th>Duration</th><th>URL</th></tr></thead>
                <tbody>
                  {course.materials.map((m, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{m.title}</td>
                      <td><span className="levelBadge">{m.type}</span></td>
                      <td>{m.duration || "—"}</td>
                      <td className="urlCell">{m.url ? <a href={m.url} target="_blank" rel="noreferrer">{m.url}</a> : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }

export default AdminCourseDetails;
