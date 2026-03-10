import { useEffect, useMemo, useState } from "react";
import { fetchEnrollments } from "../../../api/enrollments.api";
import { fetchCourses }     from "../../../api/courses.api";
import avatar1 from "../../../assets/images/student-avatar-1.png";
import avatar2 from "../../../assets/images/student-avatar-2.png";
import avatar3 from "../../../assets/images/student-avatar-3.png";
import avatar4 from "../../../assets/images/student-avatar-4.png";
import "./AdminEnrollments.css";

const AVATARS = [avatar1, avatar2, avatar3, avatar4];

const PAGE_SIZE = 10;

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }

function fmtDate(d) {
  if (!d) return "—";
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return d; }
}

export default function AdminEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [courses,     setCourses]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [page,        setPage]        = useState(1);
  const [showModal,   setShowModal]   = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [enr, crs] = await Promise.all([fetchEnrollments(), fetchCourses()]);
        if (!isMounted) return;
        setEnrollments(Array.isArray(enr) ? enr : []);
        setCourses(Array.isArray(crs) ? crs : []);
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  // Derived stats
  const stats = useMemo(() => {
    const total     = enrollments.length;
    const completed = enrollments.filter((e) => e.status === "completed").length;
    const pending   = enrollments.filter((e) => e.status === "active" || e.status === "pending").length;
    const rate      = total ? Math.round((completed / total) * 1000) / 10 : 0;
    const revenue   = enrollments.reduce((sum, enr) => {
      const course = courses.find((c) => c.id === enr.courseId);
      return sum + (Number(course?.price || 0));
    }, 0);
    return { total, completed, pending, rate, revenue };
  }, [enrollments, courses]);

  // Search filter
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return enrollments;
    return enrollments.filter((e) =>
      (e.studentName || "").toLowerCase().includes(q) ||
      (e.courseTitle  || "").toLowerCase().includes(q) ||
      (e.status       || "").toLowerCase().includes(q)
    );
  }, [enrollments, search]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe   = Math.min(page, totalPages);
  const pageItems  = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE);
  const from       = filtered.length ? (pageSafe - 1) * PAGE_SIZE + 1 : 0;
  const to         = Math.min(pageSafe * PAGE_SIZE, filtered.length);

  // Recent 5 enrollments for activity feed
  const recentActivity = useMemo(() =>
    [...enrollments]
      .sort((a, b) => (a.enrolledAt < b.enrolledAt ? 1 : -1))
      .slice(0, 5),
    [enrollments]
  );

  // Insights
  const activeCount    = enrollments.filter((e) => e.status === "active").length;
  const completedCount = enrollments.filter((e) => e.status === "completed").length;

  return (
    <div className="enrPage">
      {/* ── Header ── */}
      <div className="enrHeader">
        <div className="enrHeaderLeft">
          <h1 className="enrTitle">Enrollment Manager</h1>
          <span className="enrBadge">{stats.total} Active Students</span>
        </div>
        <div className="enrHeaderRight">
          <input
            className="enrSearch"
            type="text"
            placeholder="Search student or course..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          <button type="button" className="enrNewBtn" onClick={() => setShowModal(true)}>
            + New Enrollment
          </button>
        </div>
      </div>

      {/* ── 3 Stat cards ── */}
      <div className="enrStatRow">
        <div className="enrStatCard">
          <div className="enrStatIcon" style={{ background: "var(--stat-green)" }}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#0B1C30" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div className="enrStatBody">
            <div className="enrStatLabel">COMPLETION RATE</div>
            <div className="enrStatValue">{loading ? "…" : `${stats.rate}%`}</div>
            <div className="enrStatSub">{loading ? "…" : `${stats.completed} of ${stats.total} completed`}</div>
          </div>
        </div>

        <div className="enrStatCard">
          <div className="enrStatIcon" style={{ background: "var(--stat-purple)" }}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#4B41E1" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div className="enrStatBody">
            <div className="enrStatLabel">ACTIVE LEARNERS</div>
            <div className="enrStatValue">{loading ? "…" : stats.pending}</div>
            <div className="enrStatSub">Currently in progress</div>
          </div>
        </div>

        <div className="enrStatCard">
          <div className="enrStatIcon" style={{ background: "var(--stat-blue)" }}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#1d4ed8" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div className="enrStatBody">
            <div className="enrStatLabel">TOTAL REVENUE</div>
            <div className="enrStatValue">{loading ? "…" : `$${stats.revenue.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}</div>
            <div className="enrStatSub">From paid enrollments</div>
          </div>
        </div>
      </div>

      {/* ── Table section ── */}
      <div className="enrTableCard">
        <h2 className="enrSectionTitle">Student Participation Records</h2>
        {loading ? (
          <div className="enrLoading">Loading enrollments...</div>
        ) : !filtered.length ? (
          <div className="enrEmpty">No enrollments found.</div>
        ) : (
          <>
            <div className="enrTableWrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Enrolled At</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((enr, idx) => (
                    <tr key={enr.id}>
                      <td className="enrStudentCell">
                        <img src={enr.studentAvatarUrl || AVATARS[idx % AVATARS.length]} alt={enr.studentName || "Student"} className="enrAvatar" />
                        <span>{enr.studentName || enr.studentId}</span>
                      </td>
                      <td>{enr.courseTitle || enr.courseId}</td>
                      <td>{fmtDate(enr.enrolledAt)}</td>
                      <td>
                        <div className="enrProgressWrap">
                          <div className="enrProgressTrack">
                            <div className="enrProgressFill" style={{ width: `${enr.progress || 0}%` }} />
                          </div>
                          <span className="enrProgressPct">{enr.progress || 0}%</span>
                        </div>
                      </td>
                      <td><span className={`badge badge${cap(enr.status)}`}>{enr.status}</span></td>
                      <td className="enrNotesCell">{enr.adminNotes || "—"}</td>
                      <td>
                        <button type="button" className="enrActionBtn">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="enrPagination">
              <span className="enrPagInfo">Showing {from} to {to} of {filtered.length} entries</span>
              <div className="enrPagButtons">
                <button
                  type="button"
                  className="enrPagBtn"
                  disabled={pageSafe <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >Prev</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`enrPagBtn ${p === pageSafe ? "enrPagActive" : ""}`}
                    onClick={() => setPage(p)}
                  >{p}</button>
                ))}
                <button
                  type="button"
                  className="enrPagBtn"
                  disabled={pageSafe >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >Next</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Bottom row ── */}
      <div className="enrBottomRow">
        {/* Recent Activity */}
        <div className="enrActivityCard card">
          <h3 className="enrCardTitle">Recent Enrollment Activity</h3>
          {recentActivity.length === 0 ? (
            <div className="enrEmpty">No recent activity.</div>
          ) : (
            <ul className="enrActivityList">
              {recentActivity.map((enr) => (
                <li key={enr.id} className="enrActivityItem">
                  <div className="enrActivityDot" />
                  <div className="enrActivityBody">
                    <div className="enrActivityName">{enr.studentName || enr.studentId}</div>
                    <div className="enrActivityCourse">{enr.courseTitle || enr.courseId}</div>
                  </div>
                  <div className="enrActivityDate">{fmtDate(enr.enrolledAt)}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right column */}
        <div className="enrRightCol">
          {/* Dark graphic card */}
          <div className="enrDarkCard">
            <div className="enrDarkGraphic">
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="30" stroke="rgba(255,255,255,0.15)" strokeWidth="2"/>
                <path d="M20 40 C20 30 28 22 32 22 C36 22 44 30 44 40" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                <circle cx="32" cy="22" r="5" fill="var(--primary)" opacity="0.7"/>
                <path d="M24 40 L32 32 L40 40" stroke="var(--stat-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              </svg>
              <div className="enrDarkLabel">Enrollment Tracking</div>
              <div className="enrDarkSub">Visual insights overview</div>
            </div>
          </div>

          {/* Insights card */}
          <div className="enrInsightsCard card">
            <h3 className="enrCardTitle">Enrollment Insights</h3>
            <div className="enrInsightRow">
              <span className="enrInsightLabel">Total Enrolled</span>
              <span className="enrInsightVal">{loading ? "…" : enrollments.length}</span>
            </div>
            <div className="enrInsightRow">
              <span className="enrInsightLabel">Active</span>
              <span className="enrInsightVal">{loading ? "…" : activeCount}</span>
            </div>
            <div className="enrInsightRow">
              <span className="enrInsightLabel">Completed</span>
              <span className="enrInsightVal">{loading ? "…" : completedCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Simple modal placeholder */}
      {showModal && (
        <div className="enrModalOverlay" onClick={() => setShowModal(false)}>
          <div className="enrModal" onClick={(e) => e.stopPropagation()}>
            <h3>New Enrollment</h3>
            <p className="muted" style={{ marginTop: 8 }}>Use the API to create enrollments directly.</p>
            <button type="button" className="primaryBtn" style={{ marginTop: 16 }} onClick={() => setShowModal(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
