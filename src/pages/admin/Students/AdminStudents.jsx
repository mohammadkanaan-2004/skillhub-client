import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchStudents }    from "../../../api/students.api";
import { fetchEnrollments } from "../../../api/enrollments.api";
import { fetchCourses as getCourses } from "../../../api/courses.api";
import avatar1 from "../../../assets/images/student-avatar-1.png";
import avatar2 from "../../../assets/images/student-avatar-2.png";
import avatar3 from "../../../assets/images/student-avatar-3.png";
import avatar4 from "../../../assets/images/student-avatar-4.png";
import "./AdminStudents.css";

const AVATARS = [avatar1, avatar2, avatar3, avatar4];

const PAGE_SIZE = 10;
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }
function fmtDate(d) {
  if (!d) return "—";
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return d; }
}

export default function AdminStudents() {
  const navigate = useNavigate();
  const [students,    setStudents]    = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [courses,     setCourses]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [page,        setPage]        = useState(1);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [s, e, c] = await Promise.all([fetchStudents(), fetchEnrollments(), getCourses()]);
        if (!isMounted) return;
        setStudents(Array.isArray(s) ? s : []);
        setEnrollments(Array.isArray(e) ? e : []);
        setCourses(Array.isArray(c) ? c : []);
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  // Build per-student enrollment info
  const enrollmentMap = useMemo(() => {
    const map = {};
    enrollments.forEach((e) => {
      if (!map[e.studentId]) map[e.studentId] = [];
      map[e.studentId].push(e);
    });
    return map;
  }, [enrollments]);

  // Derived stats
  const stats = useMemo(() => {
    const total    = students.length;
    const active   = students.filter((s) => (enrollmentMap[s.id] || []).length > 0).length;
    const totalEnr = enrollments.length;
    const compEnr  = enrollments.filter((e) => e.status === "completed").length;
    const rate     = totalEnr ? Math.round((compEnr / totalEnr) * 100) : 0;
    const needsReview = enrollments.filter((e) => !e.adminNotes).length;
    return { total, active, rate, needsReview };
  }, [students, enrollments, enrollmentMap]);

  // Filter
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return students.filter((s) => {
      const matchSearch = !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.id || "").toLowerCase().includes(q);
      const enrs = enrollmentMap[s.id] || [];
      const matchStatus = statusFilter === "all" || enrs.some((e) => e.status === statusFilter);
      const matchCourse = courseFilter === "all" || enrs.some((e) => e.courseId === courseFilter);
      return matchSearch && matchStatus && matchCourse;
    });
  }, [students, search, statusFilter, courseFilter, enrollmentMap]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe   = Math.min(page, totalPages);
  const pageItems  = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE);

  return (
    <div className="asPage">
      {/* Header */}
      <div className="asHeader">
        <div>
          <h1 className="asTitle">Student Directory</h1>
          <p className="asSubtitle">Manage and monitor student engagement across all academic tracks.</p>
        </div>

      </div>

      {/* 4 Stat cards */}
      <div className="asStatRow">
        <div className="asStatCard" style={{ background: "var(--stat-blue)" }}>
          <div className="asStatLabel">Total Students</div>
          <div className="asStatValue">{loading ? "…" : stats.total}</div>
          <div className="asStatSub">Registered accounts</div>
        </div>
        <div className="asStatCard" style={{ background: "var(--stat-green)" }}>
          <div className="asStatLabel">Active Learners</div>
          <div className="asStatValue">{loading ? "…" : stats.active}</div>
          <div className="asStatSub">At least 1 enrollment</div>
        </div>
        <div className="asStatCard" style={{ background: "var(--stat-purple)" }}>
          <div className="asStatLabel">Completion Rate</div>
          <div className="asStatValue">{loading ? "…" : `${stats.rate}%`}</div>
          <div className="asStatSub">Of all enrollments</div>
        </div>
        <div className="asStatCard" style={{ background: "#FFD9D5" }}>
          <div className="asStatLabel">Needs Review</div>
          <div className="asStatValue">{loading ? "…" : stats.needsReview}</div>
          <div className="asStatSub">No admin notes yet</div>
        </div>
      </div>

      {/* Filters card */}
      <div className="card asFiltersCard">
        <input
          className="editInput asSearch"
          type="text"
          placeholder="Search by name, email, or ID..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select
          className="asSelect"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="all">Status: All</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="dropped">Dropped</option>
        </select>
        <select
          className="asSelect"
          value={courseFilter}
          onChange={(e) => { setCourseFilter(e.target.value); setPage(1); }}
        >
          <option value="all">Course: All Programs</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card asTableCard">
        {loading ? (
          <div className="muted" style={{ padding: "24px 0" }}>Loading students...</div>
        ) : !filtered.length ? (
          <div className="emptyState">No students found.</div>
        ) : (
          <>
            <div className="asTableWrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Enrollment Date</th>
                    <th>Primary Course</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((s, idx) => {
                    const enrs    = enrollmentMap[s.id] || [];
                    const primary = enrs[0];
                    const avgProg = enrs.length
                      ? Math.round(enrs.reduce((a, e) => a + (e.progress || 0), 0) / enrs.length)
                      : 0;
                    const status  = primary?.status || "—";
                    return (
                      <tr key={s.id}>
                        <td>
                          <div className="asStudentCell">
                            <img src={s.avatarUrl || AVATARS[idx % AVATARS.length]} alt={s.name} className="asAvatar" />
                            <div>
                              <div className="asStudentName">{s.name}</div>
                              <div className="asStudentEmail">{s.email || "—"}</div>
                            </div>
                          </div>
                        </td>
                        <td>{fmtDate(primary?.enrolledAt)}</td>
                        <td>{primary?.courseTitle || primary?.courseId || "—"}</td>
                        <td>
                          <div className="asProgRow">
                            <div className="asProgTrack"><div className="asProgFill" style={{ width: `${avgProg}%` }} /></div>
                            <span className="asProgPct">{avgProg}%</span>
                          </div>
                        </td>
                        <td>
                          {status !== "—"
                            ? <span className={`badge badge${cap(status)}`}>{status}</span>
                            : <span className="muted">—</span>
                          }
                        </td>
                        <td>
                          <button
                            type="button"
                            className="asViewBtn"
                            onClick={() => navigate(`/admin/students/${s.id}`)}
                          >View</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="asPagination">
              <span className="asPagInfo">
                Showing {filtered.length ? (pageSafe - 1) * PAGE_SIZE + 1 : 0} to {Math.min(pageSafe * PAGE_SIZE, filtered.length)} of {filtered.length} students
              </span>
              <div className="asPagButtons">
                <button
                  type="button" className="asPagBtn"
                  disabled={pageSafe <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >Prev</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p} type="button"
                    className={`asPagBtn ${p === pageSafe ? "asPagActive" : ""}`}
                    onClick={() => setPage(p)}
                  >{p}</button>
                ))}
                <button
                  type="button" className="asPagBtn"
                  disabled={pageSafe >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >Next</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
