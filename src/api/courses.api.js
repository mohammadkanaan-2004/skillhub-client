import { httpGet, httpPost, httpPut, httpDelete } from "./http";

export const fetchCourses     = ()                    => httpGet("/courses");
export const fetchCourseById  = (courseId)            => httpGet(`/courses/${courseId}`);
export const createCourse     = (payload)             => httpPost("/courses", payload);
export const updateCourse     = (courseId, payload)   => httpPut(`/courses/${courseId}`, payload);
export const deleteCourse     = (courseId)            => httpDelete(`/courses/${courseId}`);
