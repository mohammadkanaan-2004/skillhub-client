import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader/PageHeader";
import SectionCard from "../../../components/common/SectionCard/SectionCard";
import PrimaryButton from "../../../components/common/PrimaryButton/PrimaryButton";
import { fetchStudentById } from "../../../api/students.api";
import { fetchEnrollments, updateAdminNotes } from "../../../api/enrollments.api";
import ProgressBar from "../../../components/student/ProgressBar/ProgressBar";
import "./AdminStudentDetails.css";

function AdminStudentDetails() {
  const { studentId } = useParams();
  const navigate      = useNavigate();

  const [student,     setStudent]     = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading,     setLoading]     = useState(true);

  /* Inline notes editing */
  const [editingId,   setEditingId]   = useState(null);
  const [notesDraft,  setNotesDraft]  = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [s, enr] = await Promise.all([
          fetchStudentById(studentId),
          fetchEnrollments(`?studentId=${encodeURIComponent(studentId)}`),
        ]);
        if (!isMounted) return;
        setStudent(s);
        setEnrollments(Array.isArray(enr) ? enr : []);
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, [studentId]);

  async function saveNotes(id) {
    setSavingNotes(true);
    try {
      await updateAdminNotes(id, { adminNotes: notesDraft });
      setEnrollments((prev) =>
        prev.map((e) => (e.id === id ? { ...e, adminNotes: notesDraft } : e))
      );
      setEditingId(null);
    } catch (err) { alert(err.message); }
    finally { setSavingNotes(false); }
  }

  if (loading) return <div className="page muted">Loading student...</div>;
  if (!student) return <div className="page muted">Student not found.</div>;

  return (
    <div>
      <div className="detailsHeader">
        <PageHeader
          breadcrumb="Admin / Students / Detail"
          title={student.fullName || student.name}
          subtitle={student.email || "No email on file"}
        />
        <div className="detailsActions">
          <PrimaryButton variant="secondary" onClick={() => navigate("/admin/students")}>← All Students</PrimaryButton>
        </div>
      </div>

      {/* Profile info */}
      <div className="section">
        <div className="card overviewGrid">
          <div><span className="oLabel">Skills</span><p className="oValue">{student.skills || "—"}</p></div>
          <div><span className="oLabel">Learning Goals</span><p className="oValue">{student.learningGoals || "—"}</p></div>
          <div><span className="oLabel">Bio</span><p className="oValue">{student.bio || "—"}</p></div>
          <div><span className="oLabel">Phone</span><p className="oValue">{student.phone || "—"}</p></div>
        </div>
      </div>

      {/* Enrollments */}
      <div className="section">
        <SectionCard title={`Enrolled Courses (${enrollments.length})`}>
          {!enrollments.length ? (
            <div className="emptyState">Not enrolled in any courses.</div>
          ) : (
            <table className="table">
              <thead><tr><th>Course</th><th>Enrolled</th><th>Progress</th><th>Status</th><th>Admin Notes</th></tr></thead>
              <tbody>
                {enrollments.map((enr) => (
                  <tr key={enr.id}>
                    <td>{enr.courseTitle || enr.courseId}</td>
                    <td>{enr.enrolledAt}</td>
                    <td style={{ minWidth: 160 }}><ProgressBar progress={enr.progress} /></td>
                    <td><span className={`badge badge${cap(enr.status)}`}>{enr.status}</span></td>
                    <td>
                      {editingId === enr.id ? (
                        <div className="notesEdit">
                          <input
                            className="editInput"
                            value={notesDraft}
                            onChange={(e) => setNotesDraft(e.target.value)}
                          />
                          <button className="viewBtn" disabled={savingNotes} onClick={() => saveNotes(enr.id)}>
                            {savingNotes ? "…" : "Save"}
                          </button>
                          <button className="viewBtn" onClick={() => setEditingId(null)}>Cancel</button>
                        </div>
                      ) : (
                        <div className="notesRow">
                          <span className="muted">{enr.adminNotes || "—"}</span>
                          <button className="viewBtn" onClick={() => { setEditingId(enr.id); setNotesDraft(enr.adminNotes || ""); }}>Edit</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }

export default AdminStudentDetails;
