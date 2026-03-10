import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchEnrollments } from "../../../api/enrollments.api";
import { fetchStudentById } from "../../../api/students.api";
import { getStudentId } from "../../../auth/session";

import featuredImg from "../../../assets/images/mycourses-active-card.png";
import card2 from "../../../assets/images/mycourses-card-2.png";
import card3 from "../../../assets/images/mycourses-card-3.png";
import card4 from "../../../assets/images/mycourses-card-4.png";
import defaultAvatar from "../../../assets/images/student-avatar-mycourses.png";
import "./StudentMyCourses.css";

const GRID_IMGS = [card2, card3, card4, card2, card3, card4];

export default function StudentMyCourses() {
  const navigate   = useNavigate();
  const STUDENT_ID = getStudentId();

  const [enrollments, setEnrollments] = useState([]);
  const [student,     setStudent]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [enr, stu] = await Promise.all([
          fetchEnrollments(`?studentId=${encodeURIComponent(STUDENT_ID)}`),
          fetchStudentById(STUDENT_ID).catch(() => null),
        ]);
        if (!isMounted) return;
        setEnrollments(Array.isArray(enr) ? enr : []);
        setStudent(stu);
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, [STUDENT_ID]);

  const featuredCourse = useMemo(() =>
    [...enrollments].filter((e) => e.status !== "completed").sort((a, b) => (a.enrolledAt < b.enrolledAt ? 1 : -1))[0] || null,
    [enrollments]
  );

  const completedCount = enrollments.filter((e) => e.status === "completed").length;
  const activeCount    = enrollments.filter((e) => e.status !== "completed").length;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return enrollments;
    return enrollments.filter((e) => (e.courseTitle || "").toLowerCase().includes(q));
  }, [enrollments, search]);

  const ongoingCourses = useMemo(() =>
    filtered.filter((e) => e.status !== "completed").slice(0, 6),
    [filtered]
  );

  const avatarSrc      = student?.avatarUrl || defaultAvatar;
  const displayName    = student?.fullName || student?.name || "Student";
  const weeklyGoalPct  = Math.min(100, Math.round((completedCount / Math.max(1, enrollments.length)) * 100));

  return (
    <div className="mcPage">
      {/* Header */}
      <div className="mcHeader">
        <div className="mcHeaderLeft">
          <img src={avatarSrc} alt={displayName} className="mcHeaderAvatar"
            onError={(e) => { e.target.src = defaultAvatar; }} />
          <div>
            <h1 className="mcTitle">My Courses</h1>
            <p className="mcSub">Pick up right where you left off, {loading ? "…" : displayName}.</p>
          </div>
        </div>
        <div className="mcSearchWrap">
          <svg className="mcSearchIcon" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#9BA3B8" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="m21 21-4.35-4.35"/></svg>
          <input className="mcSearchInput" type="text" placeholder="Search your bookshelf..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {/* ── Top bento ── */}
      <div className="mcTopBento">
        {/* Featured active course */}
        <div className="mcFeaturedCard">
          <img src={featuredImg} alt="" className="mcFeatBgImg" />
          <div className="mcFeatOverlay" />
          <div className="mcFeatContent">
            {loading ? (
              <div className="mcMuted">Loading…</div>
            ) : !featuredCourse ? (
              <div className="mcNoFeatured">
                <p className="mcMuted" style={{ color: "#fff" }}>No active courses yet.</p>
                <button type="button" className="mcBrowseBtn" onClick={() => navigate("/student/courses")}>Browse Catalog</button>
              </div>
            ) : (
              <>
                <div className="mcFeatBadge">CURRENT COURSE</div>
                <h2 className="mcFeatTitle">{featuredCourse.courseTitle || featuredCourse.courseId}</h2>
                <div className="mcFeatStudents">
                  <span className="mcFeatStudentDot" />
                  {activeCount} active course{activeCount !== 1 ? "s" : ""} in progress
                </div>
                <div className="mcFeatProgSection">
                  <div className="mcFeatProgLabel">CURRENT PROGRESS</div>
                  <div className="mcFeatProgRow">
                    <div className="mcFeatProgTrack">
                      <div className="mcFeatProgFill" style={{ width: `${featuredCourse.progress || 0}%` }} />
                    </div>
                    <span className="mcFeatProgPct">{featuredCourse.progress || 0}%</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="mcFeatBtn"
                  onClick={() => navigate(`/student/my-courses/${featuredCourse.courseId}`)}
                >
                  Continue Course →
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="mcTopRight">
          <div className="mcWeeklyCard card">
            <div className="mcWeeklyHeader">
              <h3 className="mcCardTitle">Weekly Goal</h3>
            </div>
            <p className="mcWeeklySub">You've completed <strong>{weeklyGoalPct}%</strong> of your enrolled courses!</p>
            {completedCount > 0 ? (
              <div className="mcWeeklyBadge">
                <div className="mcBadgeIcon">🏆</div>
                <div>
                  <div className="mcBadgeTitle">Achievement</div>
                  <div className="mcBadgeName">{completedCount} Course{completedCount !== 1 ? "s" : ""} Completed</div>
                </div>
              </div>
            ) : (
              <div className="mcWeeklyBadge">
                <div className="mcBadgeIcon">🎓</div>
                <div>
                  <div className="mcBadgeTitle">Keep Going</div>
                  <div className="mcBadgeName">Complete your first course!</div>
                </div>
              </div>
            )}
          </div>

          <div className="mcQuickCard card">
            <h3 className="mcCardTitle" style={{ marginBottom: 12 }}>Quick Links</h3>
            {[
              { icon: "📚", label: "Student Discussion Boards",   to: "/student/my-courses" },
              { icon: "📁", label: "Course Resources & Handouts",  to: "/student/my-courses" },
              { icon: "📅", label: "Upcoming Office Hours",        to: "/student/dashboard"  },
            ].map((l) => (
              <button key={l.label} type="button" className="mcQuickLink" onClick={() => navigate(l.to)}>
                <span>{l.icon}</span>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Ongoing Courses ── */}
      <div className="mcOngoing">
        <div className="mcOngoingHeader">
          <h2 className="mcSectionTitle">Ongoing Courses</h2>
          <div className="mcViewToggle">
            <button type="button" className="mcToggleBtn mcToggleActive">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            </button>
            <button type="button" className="mcToggleBtn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mcMuted" style={{ padding: "24px 0" }}>Loading courses…</div>
        ) : ongoingCourses.length === 0 ? (
          <div className="mcEmpty">
            No ongoing courses.{" "}
            <button className="mcBrowseLink" onClick={() => navigate("/student/courses")}>Browse the catalog →</button>
          </div>
        ) : (
          <div className="mcCourseGrid">
            {ongoingCourses.map((enr, idx) => (
              <div key={enr.id} className="mcCourseCard">
                <div className="mcCourseThumb">
                  <img src={enr.courseThumbnailUrl || GRID_IMGS[idx % GRID_IMGS.length]} alt={enr.courseTitle} className="mcThumbImg" />
                </div>
                <div className="mcCourseBody">
                  <h3 className="mcCourseName">{enr.courseTitle || enr.courseId}</h3>
                  <div className="mcCourseMeta">
                    <span className="mcProgLabel">Progress: {enr.progress || 0}%</span>
                  </div>
                  <div className="mcCourseProgTrack">
                    <div className="mcCourseProgFill" style={{ width: `${enr.progress || 0}%` }} />
                  </div>
                  <button
                    type="button"
                    className="mcCourseBtn"
                    onClick={() => navigate(`/student/my-courses/${enr.courseId}`)}
                  >
                    {enr.status === "completed" ? "Review Course" : "Continue Course"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
