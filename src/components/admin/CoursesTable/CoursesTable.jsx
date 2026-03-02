import { useNavigate } from "react-router-dom";
import PrimaryButton from "../../common/PrimaryButton/PrimaryButton";
import "./CoursesTable.css";

/* Renders the admin course list table */
function CoursesTable({ courses, onDelete }) {
  const navigate = useNavigate();

  if (!courses.length) {
    return <div className="emptyState">No courses yet. Create your first course.</div>;
  }

  return (
    <div className="tableWrap">
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Level</th>
            <th>Duration</th>
            <th>Instructor</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => (
            <tr key={course.id}>
              <td className="courseTitleCell">{course.title}</td>
              <td>{course.category || "—"}</td>
              <td><span className="levelBadge">{course.level}</span></td>
              <td>{course.duration_weeks ? `${course.duration_weeks}w` : "—"}</td>
              <td>{course.instructor || "—"}</td>
              <td>
                <span className={`badge ${course.status === "active" ? "badgeActive" : "badgeDraft"}`}>
                  {course.status}
                </span>
              </td>
              <td>
                <div className="courseActions">
                  <PrimaryButton
                    variant="secondary"
                    className="smBtn"
                    onClick={() => navigate(`/admin/courses/${course.id}`)}
                  >
                    View
                  </PrimaryButton>
                  <PrimaryButton
                    variant="secondary"
                    className="smBtn"
                    onClick={() => navigate(`/admin/courses/${course.id}/edit`)}
                  >
                    Edit
                  </PrimaryButton>
                  <PrimaryButton
                    variant="danger"
                    className="smBtn"
                    onClick={() => onDelete(course.id)}
                  >
                    Delete
                  </PrimaryButton>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CoursesTable;
