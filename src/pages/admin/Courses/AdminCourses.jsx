import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCourses, deleteCourse } from "../../../api/courses.api";
import { fetchEnrollments }           from "../../../api/enrollments.api";
import card1 from "../../../assets/images/catalog-course-card-1.png";
import card2 from "../../../assets/images/catalog-course-card-2.png";
import card3 from "../../../assets/images/catalog-course-card-3.png";
import card4 from "../../../assets/images/catalog-course-card-4.png";
import card5 from "../../../assets/images/catalog-course-card-5.png";
import card6 from "../../../assets/images/catalog-course-card-6.png";
import "./AdminCourses.css";

const CARD_IMGS = [card1, card2, card3, card4, card5, card6];

const PAGE_SIZE = 10;

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }

export default function AdminCourses() {
  const navigate = useNavigate();
  const [courses,     setCourses]     = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [page,        setPage]        = useState(1);
  const [toast,       setToast]       = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [c, e] = await Promise.all([fetchCourses(), fetchEnrollments()]);
        if (!isMounted) return;
        setCourses(Array.isArray(c) ? c : []);
        setEnrollments(Array.isArray(e) ? e : []);
      } catch (err) { console.error(err); }
      finally { if (isMounted) setLoading(false); }
    }
    load();
    return () => { isMounted = false; };
  }, []);

  // Auto-dismiss toast after 4 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(false), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Enrollment count per course
  const enrollCountMap = useMemo(() => {
    const map = {};
    enrollments.forEach((e) => {
      map[e.courseId] = (map[e.courseId] || 0) + 1;
    });
    return map;
  }, [enrollments]);

  // Computed stats from real data
  const avgRating = useMemo(() => {
    const rated = courses.filter((c) => c.rating);
    if (!rated.length) return "—";
    return (rated.reduce((s, c) => s + Number(c.rating), 0) / rated.length).toFixed(1);
  }, [courses]);

  const totalRevenue = useMemo(() => {
    return courses.reduce((sum, c) => sum + (Number(c.price || 0) * (enrollCountMap[c.id] || 0)), 0);
  }, [courses, enrollCountMap]);

  // Filtered courses
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return courses;
    return courses.filter((c) =>
      (c.title || "").toLowerCase().includes(q) ||
      (c.category || "").toLowerCase().includes(q) ||
      (c.level || "").toLowerCase().includes(q)
    );
  }, [courses, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe   = Math.min(page, totalPages);
  const pageItems  = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE);

  function handleDelete(course) {
    setDeleteTarget(course);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteCourse(deleteTarget.id);
      setCourses((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    } catch (err) {
      alert(err.message || "Delete failed");
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <div className="acPage">
      {/* Bootstrap Toast notification */}
      <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1100 }}>
        <div className={`toast align-items-center text-bg-success border-0 ${toast ? "show" : ""}`} role="alert">
          <div className="d-flex">
            <div className="toast-body">Catalogue Synchronized</div>
            <button type="button" className="btn-close btn-close-white me-2 m-auto" onClick={() => setToast(false)} />
          </div>
        </div>
      </div>

      {/* Hero header */}
      <div className="acHeroHeader">
        <div>
          <h1 className="acHeroTitle">Course Management</h1>
          <p className="acHeroSub">Oversee, edit, and curate your institution's educational catalog.</p>
        </div>
        <button type="button" className="acCreateBtn" onClick={() => navigate("/admin/courses/new")}>
          + Create New Course
        </button>
      </div>

      {/* 4 Insight stat cards — Bootstrap responsive grid */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="acInsightCard">
            <div className="acInsightIcon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <div className="acInsightLabel">Total Courses</div>
            <div className="acInsightValue">{loading ? "…" : courses.length}</div>
            <div className="acInsightSub">Published in catalog</div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="acInsightCard">
            <div className="acInsightIcon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <div className="acInsightLabel">Total Enrollments</div>
            <div className="acInsightValue">{loading ? "…" : enrollments.length}</div>
            <div className="acInsightSub">Across all courses</div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="acInsightCard">
            <div className="acInsightIcon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
            <div className="acInsightLabel">Avg. Rating</div>
            <div className="acInsightValue">{loading ? "…" : avgRating}</div>
            <div className="acInsightSub">Across rated courses</div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="acInsightCard">
            <div className="acInsightIcon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div className="acInsightLabel">Total Revenue</div>
            <div className="acInsightValue">{loading ? "…" : `$${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}</div>
            <div className="acInsightSub">From paid enrollments</div>
          </div>
        </div>
      </div>

      {/* White card with controls + table */}
      <div className="card acTableCard">
        {/* Controls row */}
        <div className="acControls">
          <input
            className="editInput acSearchInput"
            type="text"
            placeholder="Search courses by title, category, or level..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          <div className="acControlBtns">
            <button type="button" className="acFilterBtn">Filter</button>
            <button type="button" className="acExportBtn">Export</button>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="d-flex align-items-center gap-2" style={{ padding: "24px 0" }}>
            <div className="spinner-border spinner-border-sm text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <span className="muted">Loading courses...</span>
          </div>
        ) : !filtered.length ? (
          <div className="emptyState">No courses found.</div>
        ) : (
          <>
            <div className="acTableWrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Category</th>
                    <th>Level</th>
                    <th>Enrollments</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((c, idx) => (
                    <tr key={c.id}>
                      <td>
                        <div className="acCourseCell">
                          <img src={c.thumbnailUrl || CARD_IMGS[idx % CARD_IMGS.length]} alt={c.title} className="acThumbImg" />
                          <div>
                            <div className="acCourseName">{c.title}</div>
                            <div className="acCourseCat">{c.category}</div>
                          </div>
                        </div>
                      </td>
                      <td>{c.category || "—"}</td>
                      <td style={{ textTransform: "capitalize" }}>{c.level || "—"}</td>
                      <td>{enrollCountMap[c.id] || 0}</td>
                      <td>
                        <span className={`badge ${c.status === "draft" ? "bg-secondary" : "bg-success"}`}>
                          {c.status || "active"}
                        </span>
                      </td>
                      <td>
                        <div className="acActionBtns">
                          <button
                            type="button"
                            className="acEditBtn"
                            onClick={() => navigate(`/admin/courses/${c.id}/edit`)}
                          >Edit</button>
                          <button
                            type="button"
                            className="acDeleteBtn"
                            onClick={() => handleDelete(c)}
                          >Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="acPagination">
              <span className="acPagInfo">
                Showing {filtered.length ? (pageSafe - 1) * PAGE_SIZE + 1 : 0} to {Math.min(pageSafe * PAGE_SIZE, filtered.length)} of {filtered.length} courses
              </span>
              <div className="acPagButtons">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`acPagBtn ${p === pageSafe ? "acPagActive" : ""}`}
                    onClick={() => setPage(p)}
                  >{p}</button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bootstrap Modal — delete confirmation */}
      {deleteTarget && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Delete Course</h5>
                <button type="button" className="btn-close" onClick={() => setDeleteTarget(null)} />
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete <strong>{deleteTarget.title}</strong>?</p>
                <p className="text-muted small mb-0">This will also remove all enrollments for this course.</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
                <button type="button" className="btn btn-danger" onClick={confirmDelete}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
