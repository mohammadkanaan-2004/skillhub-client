import { httpGet, httpPut } from "./http";

export const fetchStudents       = ()                     => httpGet("/students");
export const fetchStudentById    = (studentId)            => httpGet(`/students/${studentId}`);
export const updateStudent       = (studentId, payload)   => httpPut(`/students/${studentId}`, payload);
