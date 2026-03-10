import "./EnrolledStudentsTable.css";

/* Shows students enrolled in a specific course — used on AdminCourseDetails */
function EnrolledStudentsTable({ enrollments, onRemove }) {
  if (!enrollments.length) {
    return <div className="emptyState">No students enrolled yet.</div>;
  }

  return (
    <div className="tableWrap">
      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Enrolled</th>
            <th>Progress</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {enrollments.map((enr) => (
            <tr key={enr.id}>
              <td>{enr.studentName || enr.studentId}</td>
              <td>{enr.enrolledAt}</td>
              <td>
                <div className="progressCell">
                  <div className="miniBar">
                    <div className="miniBarFill" style={{ width: `${enr.progress}%` }} />
                  </div>
                  <span>{enr.progress}%</span>
                </div>
              </td>
              <td>
                <span className={`badge badge${cap(enr.status)}`}>{enr.status}</span>
              </td>
              <td>
                <button
                  type="button"
                  className="removeBtnSm"
                  onClick={() => onRemove(enr.id)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

export default EnrolledStudentsTable;
