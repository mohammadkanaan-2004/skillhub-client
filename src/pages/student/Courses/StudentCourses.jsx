import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCourses } from "../../../api/courses.api";
import { fetchEnrollments, createEnrollment } from "../../../api/enrollments.api";
import { getStudentId } from "../../../auth/session";

import card1 from "../../../assets/images/catalog-course-card-1.png";
import card2 from "../../../assets/images/catalog-course-card-2.png";
import card3 from "../../../assets/images/catalog-course-card-3.png";
import card4 from "../../../assets/images/catalog-course-card-4.png";
import card5 from "../../../assets/images/catalog-course-card-5.png";
import card6 from "../../../assets/images/catalog-course-card-6.png";
import "./StudentCourses.css";

const PAGE_SIZE = 6;
const FILTERS   = ["All Courses", "Web Dev", "Design", "Business", "Marketing", "Data Science"];
const CARD_IMGS = [card1, card2, card3, card4, card5, card6];

export default function StudentCourses() {
  const navigate   = useNavigate();
  const STUDENT_ID = getStudentId();

  const [courses,      setCourses]      = useState([]);
  const [enrollments,  setEnrollments]  = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [enrolling,    setEnrolling]    = useState(null);
  const [search,       setSearch]       = useState("");
  const [activeFilter, setActiveFilter] = useState("All Courses");
  const [page,         setPage]         = useState(1);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [c, e] = await Promise.all([
          fetchCourses(),
          fetchEnrollments(`?studentId=${encodeURIComponent(STUDENT_ID)}`).catch(() => []),
        ]);
        if (!isMounted) return;
        setCourses(Array.isArray(c) ? c : []);
        setEnrollments(Array.isArray(e) ? e : []);
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, [STUDENT_ID]);

  const enrolledIds = useMemo(() => new Set(enrollments.map((e) => e.courseId)), [enrollments]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return courses.filter((c) => {
      const matchSearch = !q || (c.title || "").toLowerCase().includes(q) || (c.category || "").toLowerCase().includes(q) || (c.instructor || "").toLowerCase().includes(q);
      const matchFilter = activeFilter === "All Courses" || (c.category || "").toLowerCase().includes(activeFilter.toLowerCase());
      return matchSearch && matchFilter;
    });
  }, [courses, search, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe   = Math.min(page, totalPages);
  const pageItems  = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE);

  async function handleEnroll(courseId) {
    setEnrolling(courseId);
    try {
      await createEnrollment({ studentId: STUDENT_ID, courseId });
      setEnrollments((prev) => [...prev, { courseId }]);
      navigate(`/student/my-courses/${courseId}`);
    } catch (err) {
      if (err.message?.includes("Already enrolled") || err.message?.includes("already")) {
        navigate(`/student/my-courses/${courseId}`);
      } else {
        alert(err.message || "Enroll failed");
      }
    } finally { setEnrolling(null); }
  }

  return (
    <div className="scPage">
      {/* Header */}
      <div className="scHeader">
        <h1 className="scTitle">Course Catalog</h1>
        <p className="scSubtitle">Explore our full library of expert-led courses.</p>
      </div>

      {/* Search */}
      <div className="scSearchWrap">
        <svg className="scSearchIcon" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#9BA3B8" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="m21 21-4.35-4.35"/></svg>
        <input
          className="scSearchInput"
          type="text"
          placeholder="Search for courses, skills, or instructors..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {/* Filters */}
      <div className="scFilterRow">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={`scFilterPill${activeFilter === f ? " scFilterActive" : ""}`}
            onClick={() => { setActiveFilter(f); setPage(1); }}
          >{f}</button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="scLoading">Loading courses…</div>
      ) : pageItems.length === 0 ? (
        <div className="scEmpty">No courses found.</div>
      ) : (
        <div className="scGrid">
          {pageItems.map((course, idx) => {
            const enrolled = enrolledIds.has(course.id);
            const price    = course.price != null ? Number(course.price) : 0;
            const rating   = course.rating ? Number(course.rating).toFixed(1) : "4.5";
            const img      = course.thumbnailUrl || CARD_IMGS[idx % CARD_IMGS.length];
            return (
              <div key={course.id} className="scCard">
                <div className="scThumb">
                  <img src={img} alt={course.title} className="scThumbImg" />
                  <div className="scThumbOverlay">
                    <span className="scCatBadge">{course.category || "General"}</span>
                    <span className="scRating">★ {rating}</span>
                  </div>
                </div>

                <div className="scBody">
                  <h3 className="scCardTitle">{course.title}</h3>
                  <p className="scInstructor">{course.instructor || "SkillHub Instructor"}</p>

                  <div className="scCardFooter">
                    <span className="scPrice">{price > 0 ? `$${price.toFixed(2)}` : "Free"}</span>
                    <button
                      type="button"
                      className={`scViewBtn${enrolled ? " scEnrolled" : ""}`}
                      disabled={enrolling === course.id}
                      onClick={() => enrolled ? navigate(`/student/my-courses/${course.id}`) : handleEnroll(course.id)}
                    >
                      {enrolling === course.id ? "Enrolling…" : enrolled ? "Continue →" : price > 0 ? "Enroll →" : "Enroll Free"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="scPagination">
          <button type="button" className="scPagBtn" disabled={pageSafe <= 1} onClick={() => setPage((p) => p - 1)}>‹</button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
            <button key={p} type="button" className={`scPagBtn${p === pageSafe ? " scPagActive" : ""}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          {totalPages > 5 && <span className="scPagEllipsis">…</span>}
          {totalPages > 5 && (
            <button type="button" className={`scPagBtn${totalPages === pageSafe ? " scPagActive" : ""}`} onClick={() => setPage(totalPages)}>{totalPages}</button>
          )}
          <button type="button" className="scPagBtn" disabled={pageSafe >= totalPages} onClick={() => setPage((p) => p + 1)}>›</button>
        </div>
      )}

      {/* Help bubble */}
      <button type="button" className="scHelpBtn" title="Get help" onClick={() => navigate("/student/profile")}>
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
      </button>
    </div>
  );
}
