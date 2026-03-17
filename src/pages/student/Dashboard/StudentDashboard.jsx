import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getStudentId } from "../../../auth/session";
import { fetchStudentById } from "../../../api/students.api";
import { fetchEnrollments } from "../../../api/enrollments.api";
import { fetchStudentStats } from "../../../api/stats.api";
import { fetchDailyTip } from "../../../services/adviceService";
import avatarImg from "../../../assets/images/student-avatar-dashboard.png";
import "./StudentDashboard.css";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function StudentDashboard() {
  const navigate   = useNavigate();
  const STUDENT_ID = getStudentId();

  const [student,     setStudent]     = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [stats,       setStats]       = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [tip,         setTip]         = useState("");
  const [tipLoading,  setTipLoading]  = useState(true);

  useEffect(() => {
    if (!STUDENT_ID) return;
    let isMounted = true;
    async function load() {
      try {
        const [s, enr, st] = await Promise.all([
          fetchStudentById(STUDENT_ID).catch(() => null),
          fetchEnrollments(`?studentId=${encodeURIComponent(STUDENT_ID)}`).catch(() => []),
          fetchStudentStats(STUDENT_ID).catch(() => null),
        ]);
        if (!isMounted) return;
        setStudent(s);
        setEnrollments(Array.isArray(enr) ? enr : []);
        setStats(st);
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, [STUDENT_ID]);

  async function loadTip() {
    setTipLoading(true);
    try {
      const advice = await fetchDailyTip();
      setTip(advice);
    } catch {
      setTip("Keep learning — every lesson brings you closer to your goal.");
    } finally {
      setTipLoading(false);
    }
  }

  useEffect(() => { loadTip(); }, []);

  const inProgress     = useMemo(() => enrollments.filter((e) => e.status !== "completed"), [enrollments]);
  const completed      = useMemo(() => enrollments.filter((e) => e.status === "completed").length, [enrollments]);
  const resumeCourse   = useMemo(() =>
    [...inProgress].sort((a, b) => (a.enrolledAt < b.enrolledAt ? 1 : -1))[0] || null,
    [inProgress]
  );
  const currentCourses = useMemo(() => inProgress.slice(0, 3), [inProgress]);
  const firstName      = (student?.fullName || student?.name || "Student").split(" ")[0];

  const streak        = stats?.streak       ?? 0;
  const totalHours    = stats?.totalHours   ?? 0;
  const weeklyGoalPct = stats?.weeklyGoalPct ?? 0;
  const bars          = stats?.weeklyBars   || DAYS.map(() => 0);
  const labels        = stats?.weeklyLabels || DAYS;

  /* Find which bar is today */
  const todaySlot = (new Date().getDay() + 6) % 7; // 0=Mon
  const todayIdx  = labels.findIndex((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return (d.getDay() + 6) % 7 === todaySlot;
  });

  return (
    <div className="sdPage">

      {/* ── Welcome row ── */}
      <div className="sdWelcomeRow">
        <div className="sdWelcomeLeft">
          <img src={student?.avatarUrl || avatarImg} alt="avatar" className="sdWelcomeAvatar"
            onError={(e) => { e.target.src = avatarImg; }} />
          <div>
            <h1 className="sdWelcomeTitle">
              Welcome back, {loading ? "…" : firstName}!
            </h1>
            <p className="sdWelcomeSub">
              {loading
                ? "Loading your progress…"
                : weeklyGoalPct > 0
                  ? `You've touched ${weeklyGoalPct}% of your active courses this week. Keep it up!`
                  : "Start learning today to hit your weekly goal!"}
            </p>
          </div>
        </div>
        {streak > 0 && (
          <div className="sdStreakBadge">
            <span className="sdStreakFire">🔥</span>
            <span className="sdStreakText">{streak} Day Streak</span>
          </div>
        )}
      </div>

      {/* ── Top row: hero dark card + stat stack ── */}
      <div className="sdTopRow">
        <div className="sdHeroCard">
          <div className="sdHeroLeft">
            <span className="sdHeroBadge">CONTINUE LEARNING</span>
            {resumeCourse ? (
              <>
                <h2 className="sdHeroTitle">{resumeCourse.courseTitle || resumeCourse.courseId}</h2>
                <p className="sdHeroMeta">Pick up where you left off — {resumeCourse.progress || 0}% complete</p>
                <div className="sdHeroProgRow">
                  <div className="sdHeroProgTrack">
                    <div className="sdHeroProgFill" style={{ width: `${resumeCourse.progress || 0}%` }} />
                  </div>
                  <span className="sdHeroProgPct">{resumeCourse.progress || 0}%</span>
                </div>
                <button type="button" className="sdHeroBtn"
                  onClick={() => navigate(`/student/my-courses/${resumeCourse.courseId}`)}>
                  Resume Lesson →
                </button>
              </>
            ) : (
              <>
                <h2 className="sdHeroTitle">No active courses yet</h2>
                <p className="sdHeroMeta">Browse the catalog and enroll to start your journey.</p>
                <button type="button" className="sdHeroBtn" onClick={() => navigate("/student/courses")}>
                  Browse Courses →
                </button>
              </>
            )}
          </div>
          <div className="sdHeroThumb">
            <div className="sdThumbInner">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.15)" strokeWidth="2"/>
                <path d="M18 30 L24 18 L30 30" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                <circle cx="24" cy="18" r="3" fill="var(--primary)" opacity="0.7"/>
              </svg>
              <div className="sdThumbLabel">Learning</div>
              <div className="sdThumbSub">In Progress</div>
            </div>
          </div>
        </div>

        <div className="sdStatStack">
          <div className="sdStatCard">
            <div className="sdStatLabel">TOTAL STUDY TIME</div>
            <div className="sdStatNum">
              {loading ? "…" : totalHours}
              <span className="sdStatUnit">hrs</span>
            </div>
            <div className="sdStatSub">
              <span className="sdStatCheck">✓</span> Estimated from progress
            </div>
          </div>
          <div className="sdStatCard">
            <div className="sdStatLabel">COURSES IN PROGRESS</div>
            <div className="sdStatNum">{loading ? "…" : inProgress.length}</div>
            <div className="sdStatSub">{completed} course{completed !== 1 ? "s" : ""} completed</div>
          </div>
        </div>
      </div>

      {/* ── Daily Learning Tip — Advice Slip API ── */}
      <div className="sdTipCard">
        <div className="sdTipLeft">
          <span className="sdTipIcon">💡</span>
          <div>
            <div className="sdTipLabel">DAILY LEARNING TIP</div>
            <p className="sdTipText">
              {tipLoading ? "Fetching your tip…" : `"${tip}"`}
            </p>
          </div>
        </div>
        <button type="button" className="sdTipRefresh" onClick={loadTip} disabled={tipLoading}>
          {tipLoading ? "…" : "New Tip"}
        </button>
      </div>

      {/* ── Bottom row: activity + courses ── */}
      <div className="sdBottomRow">
        {/* Learning Activity chart */}
        <div className="card sdActivityCard">
          <div className="sdActivityHeader">
            <div>
              <h3 className="sdSectionTitle">Learning Activity</h3>
            </div>
            <span className="sdThisWeek">This Week</span>
          </div>
          <div className="sdBarChart">
            {bars.map((h, i) => (
              <div key={i} className="sdBarCol">
                <div
                  className={`sdBar${i === todayIdx ? " sdBarActive" : ""}`}
                  style={{ height: `${Math.max(4, h)}%` }}
                />
                <div className="sdBarLabel">{labels[i] || DAYS[i]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Current courses + Quick links */}
        <div className="card sdCoursesCard">
          <div className="sdCoursesHeader">
            <h3 className="sdSectionTitle">Current Courses</h3>
            <button type="button" className="sdViewAll" onClick={() => navigate("/student/my-courses")}>
              View All
            </button>
          </div>

          <div className="sdCourseList">
            {loading ? (
              <div className="sdMuted">Loading…</div>
            ) : currentCourses.length === 0 ? (
              <div className="sdMuted">No active courses yet.</div>
            ) : (
              currentCourses.map((enr) => (
                <div key={enr.id} className="sdCourseRow"
                  onClick={() => navigate(`/student/my-courses/${enr.courseId}`)}>
                  <div className="sdCourseRowTitle">{enr.courseTitle || enr.courseId}</div>
                  <div className="sdCourseProgRow">
                    <div className="sdCourseProgTrack">
                      <div className="sdCourseProgFill" style={{ width: `${enr.progress || 0}%` }} />
                    </div>
                    <span className="sdCourseProgPct">{enr.progress || 0}%</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="sdQuickLinks">
            <div className="sdQuickTitle">QUICK LINKS</div>
            <button type="button" className="sdQuickBtn" onClick={() => navigate("/student/my-courses")}>
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              My Courses
            </button>
            <button type="button" className="sdQuickBtn" onClick={() => navigate("/student/courses")}>
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
              Browse Catalog
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
