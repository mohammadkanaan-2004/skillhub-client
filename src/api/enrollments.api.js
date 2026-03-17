import { httpGet, httpPost, httpPut, httpDelete } from "./http";

export const fetchEnrollments      = (query = "")     => httpGet(`/enrollments${query}`);
export const createEnrollment      = (payload)        => httpPost("/enrollments", payload);
export const updateProgress        = (id, payload)    => httpPut(`/enrollments/${id}/progress`, payload);
export const updateCurrentLesson   = (id, payload)    => httpPut(`/enrollments/${id}/lesson`, payload);
export const updateAdminNotes      = (id, payload)    => httpPut(`/enrollments/${id}/notes`, payload);
export const deleteEnrollment      = (id)             => httpDelete(`/enrollments/${id}`);
