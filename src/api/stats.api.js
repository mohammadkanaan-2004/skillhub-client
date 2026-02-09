import { httpGet } from "./http";

export const fetchAdminStats   = ()            => httpGet("/stats/admin");
export const fetchStudentStats = (studentId)   => httpGet(`/stats/student/${encodeURIComponent(studentId)}`);
