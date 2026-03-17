import { httpPost } from "./http";

export const login  = (email, password) => httpPost("/auth/login",  { email, password });
export const signup = (email, password, name) => httpPost("/auth/signup", { email, password, name });
