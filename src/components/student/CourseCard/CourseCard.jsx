import PrimaryButton from "../../common/PrimaryButton/PrimaryButton";
import "./CourseCard.css";

const CATEGORY_ICONS = {
  "Web Development": "🌐",
  "Frontend": "🎨",
  "Backend": "⚙️",
  "Data Science": "📊",
  "Design": "✏️",
  "General": "📖",
};

function CourseCard({ course, isEnrolled, enrolling, onEnroll }) {
  const icon = CATEGORY_ICONS[course.category] || "📖";

  return (
    <div className="courseCard card">
      <div className="courseCardThumb">
        <span className="courseCardThumbIcon">{icon}</span>
      </div>

      <div className="courseCardBody">
        <div className="courseCardTop">
          <span className="courseLevelTag">{course.level || "beginner"}</span>
          <span className="courseCategoryTag">{course.category || "General"}</span>
        </div>

        <h3 className="courseCardTitle">{course.title}</h3>
        <p className="courseCardDesc">{course.description || "No description provided."}</p>

        <div className="courseCardMeta">
          <span>By <strong>{course.instructor || "Admin"}</strong></span>
          {course.durationWeeks && <span>{course.durationWeeks} weeks</span>}
        </div>

        <div className="courseCardFooter">
          {isEnrolled ? (
            <div className="enrolledBadge">✓ Enrolled</div>
          ) : (
            <PrimaryButton
              onClick={() => onEnroll(course.id)}
              disabled={enrolling === course.id}
            >
              {enrolling === course.id ? "Enrolling..." : "Enroll Now"}
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseCard;
