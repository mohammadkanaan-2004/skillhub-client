import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchCourseById }                          from "../../../api/courses.api";
import { fetchEnrollments, updateProgress,
         updateCurrentLesson }                      from "../../../api/enrollments.api";
import { fetchStudentById }                         from "../../../api/students.api";
import { getStudentId }                             from "../../../auth/session";
import "./StudentCourseView.css";

const TABS = ["Visual Discussion", "Text Submission", "Narrated"];

/* Fallback lessons shown when a course has no materials yet */
const FALLBACK_LESSONS = [
  { num: "01", title: "Introduction to the Course", type: "video", duration: "10 min" },
  { num: "02", title: "Core Concepts",              type: "video", duration: "20 min" },
  { num: "03", title: "Hands-on Practice",          type: "video", duration: "25 min" },
  { num: "04", title: "Module Quiz",                type: "quiz",  duration: "15 min" },
];

function getYoutubeEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function StudentCourseView() {
  const { courseId } = useParams();
  const navigate     = useNavigate();
  const STUDENT_ID   = getStudentId();

  const [course,       setCourse]       = useState(null);
  const [enrollment,   setEnrollment]   = useState(null);
  const [studentName,  setStudentName]  = useState("");
  const [loading,      setLoading]      = useState(true);
  const [saving,       setSaving]       = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [progressVal,  setProgressVal]  = useState(0);
  const [activeLesson, setActiveLesson] = useState(0);
  const [activeTab,    setActiveTab]    = useState(0);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [c, enrs, stu] = await Promise.all([
          fetchCourseById(courseId),
          fetchEnrollments(`?studentId=${encodeURIComponent(STUDENT_ID)}`).catch(() => []),
          fetchStudentById(STUDENT_ID).catch(() => null),
        ]);
        if (!isMounted) return;
        setCourse(c);
        const enr = (Array.isArray(enrs) ? enrs : []).find((e) => e.courseId === courseId) || null;
        setEnrollment(enr);
        setProgressVal(enr?.progress ?? 0);
        /* Restore last lesson position */
        if (enr?.currentLessonIndex != null) setActiveLesson(enr.currentLessonIndex);
        setStudentName(stu?.fullName || stu?.name || "Student");
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, [courseId, STUDENT_ID]);

  async function handleSaveProgress() {
    if (!enrollment) return;
    setSaving(true);
    try {
      const isComplete = progressVal >= 100;
      await updateProgress(enrollment.id, {
        progress: progressVal,
        status:   isComplete ? "completed" : "active",
      });
      setEnrollment((prev) => ({ ...prev, progress: progressVal, status: isComplete ? "completed" : "active" }));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  }

  /* Save lesson index to DB whenever student navigates */
  async function goToLesson(idx) {
    setActiveLesson(idx);
    if (enrollment) {
      updateCurrentLesson(enrollment.id, { currentLessonIndex: idx }).catch(() => {});
    }
  }

  if (loading) return <div className="cvLoading">Loading course…</div>;
  if (!course)  return <div className="cvLoading">Course not found.</div>;

  /* Build lesson list from real materials_json; fall back when empty */
  const rawMaterials = Array.isArray(course.materials) && course.materials.length > 0
    ? course.materials
    : FALLBACK_LESSONS;

  const lessons = rawMaterials.map((m, i) => ({
    num:      String(i + 1).padStart(2, "0"),
    title:    m.title    || `Lesson ${i + 1}`,
    type:     m.type     || "video",
    duration: m.duration || "—",
    url:      m.url      || "",
  }));

  /* Downloadable resources = materials of type "doc" or "pdf" */
  const resources = rawMaterials.filter((m) => m.type === "doc" || m.type === "pdf");

  const current = lessons[activeLesson] || lessons[0];

  return (
    <div className="cvWrap">
      {/* ── LEFT CURRICULUM SIDEBAR ── */}
      <aside className="cvSidebar">
        <div className="cvSideHead">
          <div className="cvSideStudent">{studentName}</div>
          <span className="cvSideNewBadge">NEW</span>
        </div>

        <div className="cvCurriculumLabel">CURRICULUM</div>

        <ul className="cvLessonList">
          {lessons.map((l, i) => (
            <li
              key={i}
              className={`cvLessonItem${i === activeLesson ? " cvLessonActive" : ""}`}
              onClick={() => goToLesson(i)}
            >
              <span className="cvLessonNum">{l.num}</span>
              <div className="cvLessonMeta">
                <div className="cvLessonTitle">{l.title}</div>
                <div className="cvLessonSub">
                  {l.type === "quiz"
                    ? <span className="cvQuizBadge">Quiz</span>
                    : <span>{l.duration}</span>
                  }
                </div>
              </div>
              {i === activeLesson && <div className="cvLessonPlayDot" />}
            </li>
          ))}
        </ul>

        <div className="cvSideFooter">
          <button type="button" className="cvGoClassBtn" onClick={() => navigate("/student/my-courses")}>
            Go to Classroom →
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className="cvMain">
        {/* Dark video player */}
        <div className="cvPlayer">
          {current.type?.toLowerCase() === "video" && current.url ? (
            getYoutubeEmbedUrl(current.url) ? (
              <iframe
                className="cvPlayerIframe"
                src={getYoutubeEmbedUrl(current.url)}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={current.title}
                style={{ width: '100%', aspectRatio: '16/9', border: 'none', display: 'block' }}
              />
            ) : (
              <video
                className="cvPlayerVideo"
                controls
                src={current.url}
                poster={course.thumbnailUrl || undefined}
                style={{ width: '100%', aspectRatio: '16/9', display: 'block', backgroundColor: '#000' }}
              />
            )
          ) : (
            <div
              className="cvPlayerBg"
              style={{
                backgroundImage: course.thumbnailUrl ? `url(${course.thumbnailUrl})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <button type="button" className="cvPlayBtn">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>
              </button>
            </div>
          )}
          <div className="cvPlayerBar">
            <div className="cvPlayerFill" style={{ width: `${progressVal}%` }} />
          </div>
        </div>

        {/* Lesson title row */}
        <div className="cvTitleRow">
          <div className="cvTitleLeft">
            <h2 className="cvLessonH2">{current.title}</h2>
            <div className="cvLessonStats">
              <span className="cvStatItem">
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/></svg>
                {current.duration !== "—" ? current.duration : course.durationWeeks ? `${course.durationWeeks} weeks` : "Self-paced"}
              </span>
              <span className="cvStatDot" />
              <span className="cvStatItem">
                ★ {course.rating ? course.rating.toFixed(1) : "4.5"} · {course.instructor || "Instructor"}
              </span>
            </div>
          </div>
          <div className="cvTitleActions">
            <button type="button" className="cvResourcesBtn">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              RESOURCES
            </button>
            <button
              type="button"
              className="cvNextBtn"
              disabled={activeLesson >= lessons.length - 1}
              onClick={() => goToLesson(Math.min(lessons.length - 1, activeLesson + 1))}
            >
              Next Lesson →
            </button>
          </div>
        </div>

        {/* Tab nav */}
        <div className="cvTabRow">
          {TABS.map((t, i) => (
            <button key={t} type="button"
              className={`cvTabBtn${i === activeTab ? " cvTabActive" : ""}`}
              onClick={() => setActiveTab(i)}>{t}</button>
          ))}
        </div>

        {/* Content row: overview + resources */}
        <div className="cvContentRow">
          {/* Lesson Overview */}
          <div className="cvOverview card">
            <h4 className="cvOverviewTitle">Lesson Overview</h4>
            <p className="cvOverviewText">
              {course.description || "Dive into this lesson and explore the key concepts covered in this module. Work through the exercises and examples to strengthen your understanding."}
            </p>
            {enrollment && (
              <div className="cvProgressSection">
                <div className="cvProgressLabel">Your Progress</div>
                <div className="cvProgressRow">
                  <input
                    type="range"
                    min={0} max={100} step={5}
                    value={progressVal}
                    onChange={(e) => setProgressVal(Number(e.target.value))}
                    className="cvSlider"
                  />
                  <span className="cvSliderPct">{progressVal}%</span>
                </div>
                <button
                  type="button"
                  className={`cvSaveBtn${saved ? " cvSaveBtnSuccess" : ""}`}
                  onClick={handleSaveProgress}
                  disabled={saving}
                >
                  {saving ? "Saving…" : saved ? "Saved ✓" : "Save Progress"}
                </button>
              </div>
            )}
          </div>

          {/* Resources panel — real doc materials from DB */}
          <div className="cvResourcePanel">
            <div className="cvResourceHeader">
              <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              RESOURCES
            </div>
            <div className="cvResourceList">
              {resources.length > 0 ? (
                resources.map((r, i) => (
                  <div key={i} className="cvResourceItem">
                    <div className="cvResourceIcon">📄</div>
                    <div className="cvResourceInfo">
                      <div className="cvResourceName">{r.title}</div>
                      <div className="cvResourceSize">{r.type?.toUpperCase()}</div>
                    </div>
                    {r.url ? (
                      <a href={r.url} target="_blank" rel="noreferrer" className="cvDownloadBtn">
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                      </a>
                    ) : (
                      <button type="button" className="cvDownloadBtn" disabled>
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div style={{ fontSize: 13, color: "var(--muted)" }}>
                  No downloadable resources for this course yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
