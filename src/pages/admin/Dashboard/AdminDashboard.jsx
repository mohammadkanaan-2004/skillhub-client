import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCourses }     from "../../../api/courses.api";
import { fetchStudents }    from "../../../api/students.api";
import { fetchEnrollments } from "../../../api/enrollments.api";
import { fetchAdminStats }  from "../../../api/stats.api";
import adminAvatar from "../../../assets/images/admin-avatar.png";
import "./AdminDashboard.css";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }
function fmtDate(d) {
  if (!d) return "—";
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return d; }
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [courses,     setCourses]     = useState([]);
  const [students,    setStudents]    = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [stats,       setStats]       = useState(null);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [c, s, e, st] = await Promise.all([
          fetchCourses(),
          fetchStudents(),
          fetchEnrollments(),
          fetchAdminStats().catch(() => null),
        ]);
        if (!isMounted) return;
        setCourses(Array.isArray(c) ? c : []);
        setStudents(Array.isArray(s) ? s : []);
        setEnrollments(Array.isArray(e) ? e : []);
        setStats(st);
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  const recent = useMemo(() =>
    [...enrollments].sort((a, b) => (a.enrolledAt < b.enrolledAt ? 1 : -1)).slice(0, 5),
    [enrollments]
  );

  const activity = useMemo(() =>
    [...enrollments].sort((a, b) => (a.enrolledAt < b.enrolledAt ? 1 : -1)).slice(0, 5),
    [enrollments]
  );

  /* Use real stats bars if available, otherwise fall back to proportional from enrollments */
  const bars   = stats?.weeklyBars   || DAYS.map(() => 0);
  const labels = stats?.weeklyLabels || DAYS;

  return (
    <div className="adPage">
      {/* ── Header ── */}
      <div className="adHeader">
        <div className="adHeaderLeft">
          <img src={adminAvatar} alt="Admin" className="adAvatar" />
          <div>
            <h1 className="adTitle">Admin Dashboard</h1>
            <p className="adSubtitle">Academy overview at a glance — manage your institution's data.</p>
          </div>
        </div>
        <div className="adHeaderActions">
          <button type="button" className="adBtnOutline" onClick={() => navigate("/admin/students")}>Manage Students</button>
          <button type="button" className="adBtnFilled"  onClick={() => navigate("/admin/courses/new")}>+ Add Course</button>
        </div>
      </div>

      {/* ── 3 KPI cards ── */}
      <div className="adKpiRow">
        <div className="adKpiCard">
          <div className="adKpiIcon" style={{ background: "var(--stat-blue)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div className="adKpiLabel">Total Students</div>
          <div className="adKpiValue">{loading ? "…" : students.length}</div>
          <div className="adKpiSub">Registered accounts</div>
        </div>

        <div className="adKpiCard">
          <div className="adKpiIcon" style={{ background: "var(--stat-green)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          <div className="adKpiLabel">Active Enrollments</div>
          <div className="adKpiValue">{loading ? "…" : enrollments.length}</div>
          <div className="adKpiSub">{loading ? "…" : `${stats?.completionRate ?? 0}% completion rate`}</div>
        </div>

        <div className="adKpiCard">
          <div className="adKpiIcon" style={{ background: "var(--stat-purple)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          </div>
          <div className="adKpiLabel">Total Courses</div>
          <div className="adKpiValue">{loading ? "…" : courses.length}</div>
          <div className="adKpiSub">Published courses</div>
        </div>
      </div>

      {/* ── Middle row ── */}
      <div className="adMidRow">
        {/* Enrollment Trends chart — real data */}
        <div className="adChartCard card">
          <div className="adChartHeader">
            <h2 className="adChartTitle">Enrollment Trends</h2>
            <span className="adChartMeta">Last 7 days</span>
          </div>
          <div className="adBarChart">
            {bars.map((h, i) => (
              <div key={i} className="adBarCol">
                <div className="adBar" style={{ height: `${Math.max(4, h)}%` }} />
                <div className="adBarLabel">{labels[i] || DAYS[i]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity feed */}
        <div className="adActivityCard card">
          <h2 className="adChartTitle" style={{ marginBottom: 16 }}>Recent Activity</h2>
          {loading ? (
            <div className="muted">Loading...</div>
          ) : !activity.length ? (
            <div className="muted">No recent activity.</div>
          ) : (
            <ul className="adActivityList">
              {activity.map((enr) => (
                <li key={enr.id} className="adActivityItem">
                  <div className="adActivityDot" />
                  <div>
                    <div className="adActivityName">{enr.studentName || enr.studentId}</div>
                    <div className="adActivityCourse">enrolled in {enr.courseTitle || enr.courseId}</div>
                    <div className="adActivityDate">{fmtDate(enr.enrolledAt)}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* ── Recent Enrollments table ── */}
      <div className="card adTableCard">
        <div className="adTableHeader">
          <h2 className="adChartTitle">Recent Enrollments</h2>
          <button type="button" className="adBtnOutline" onClick={() => navigate("/admin/enrollments")}>View All</button>
        </div>
        {loading ? (
          <div className="muted" style={{ padding: "16px 0" }}>Loading...</div>
        ) : !recent.length ? (
          <div className="emptyState">No enrollments yet.</div>
        ) : (
          <table className="table" style={{ marginTop: 16 }}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Enrolled</th>
                <th>Progress</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((enr) => (
                <tr key={enr.id}>
                  <td style={{ fontWeight: 600 }}>{enr.studentName || enr.studentId}</td>
                  <td>{enr.courseTitle || enr.courseId}</td>
                  <td>{fmtDate(enr.enrolledAt)}</td>
                  <td>
                    <div className="adProgRow">
                      <div className="adProgTrack"><div className="adProgFill" style={{ width: `${enr.progress || 0}%` }} /></div>
                      <span>{enr.progress || 0}%</span>
                    </div>
                  </td>
                  <td><span className={`badge badge${cap(enr.status)}`}>{enr.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
