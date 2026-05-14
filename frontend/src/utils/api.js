/**
 * frontend/src/utils/api.js
 * ─────────────────────────
 * Centralised Axios instance with:
 *  - Base URL from env
 *  - JWT attach on every request
 *  - Auto token refresh on 401
 *  - Global error toast fallback
 */

import axios from "axios";
import toast from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 / global errors ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Auto-refresh once on 401
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, null, {
            headers: { Authorization: `Bearer ${refreshToken}` },
          });
          localStorage.setItem("access_token", data.access_token);
          original.headers.Authorization = `Bearer ${data.access_token}`;
          return api(original);
        } catch {
          // Refresh failed — log out
          localStorage.clear();
          window.location.href = "/login";
        }
      }
    }

    // Show toast for server errors (skip 401 which is handled above)
    const msg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Something went wrong";
    if (error.response?.status !== 401) {
      toast.error(msg);
    }

    return Promise.reject(error);
  }
);

export default api;

// ── Convenience helpers ───────────────────────────────────────────────────────
export const authApi = {
  register:       (d) => api.post("/auth/register", d),
  login:          (d) => api.post("/auth/login", d),
  googleLogin:    (d) => api.post("/auth/google", d),
  forgotPassword: (d) => api.post("/auth/forgot-password", d),
  resetPassword:  (token, d) => api.put(`/auth/reset-password/${token}`, d),
  me:             ()  => api.get("/auth/me"),
  refresh:        ()  => api.post("/auth/refresh"),
};

export const usersApi = {
  getMe:            ()      => api.get("/users/me"),
  updateMe:         (d)     => api.put("/users/me", d),
  uploadAvatar:     (form)  => api.post("/users/avatar", form, { headers: { "Content-Type": "multipart/form-data" } }),
  uploadResume:     (form)  => api.post("/users/resume", form, { headers: { "Content-Type": "multipart/form-data" } }),
  addSkill:         (d)     => api.post("/users/skills", d),
  removeSkill:      (name)  => api.delete(`/users/skills/${name}`),
  toggleBookmark:   (id)    => api.post(`/users/bookmarks/${id}`),
  getBookmarks:     ()      => api.get("/users/bookmarks"),
  getNotifications: (unread)=> api.get(`/users/notifications${unread ? "?unread=true" : ""}`),
  markRead:         (id)    => api.put("/users/notifications/read", id ? { notif_id: id } : {}),
  publicProfile:    (id)    => api.get(`/users/${id}`),
};

export const mentorsApi = {
  list:          (params) => api.get("/mentors", { params }),
  get:           (id)     => api.get(`/mentors/${id}`),
  register:      (d)      => api.post("/mentors/register", d),
  request:       (id, d)  => api.post(`/mentors/${id}/request`, d),
  bookSession:   (d)      => api.post("/mentors/sessions", d),
  mySessions:    ()       => api.get("/mentors/sessions/mine"),
  updateSession: (id, d)  => api.put(`/mentors/sessions/${id}/status`, d),
  review:        (id, d)  => api.post(`/mentors/${id}/review`, d),
};

export const projectsApi = {
  list:   (params) => api.get("/projects", { params }),
  get:    (id)     => api.get(`/projects/${id}`),
  create: (d)      => api.post("/projects", d),
  join:   (id)     => api.post(`/projects/${id}/join`),
  manage: (pid, uid, d) => api.put(`/projects/${pid}/members/${uid}`, d),
  update: (id, d)  => api.put(`/projects/${id}`, d),
};

export const opportunitiesApi = {
  list:   (params) => api.get("/opportunities", { params }),
  get:    (id)     => api.get(`/opportunities/${id}`),
  apply:  (id)     => api.post(`/opportunities/${id}/apply`),
  save:   (id)     => api.post(`/opportunities/${id}/save`),
};

export const aiApi = {
  recommendations: ()       => api.get("/ai/recommendations"),
  roadmap:         (career) => api.get("/ai/roadmap", { params: { career } }),
  careerPaths:     ()       => api.get("/ai/career-paths"),
  gapAnalysis:     (career) => api.get("/ai/gap-analysis", { params: { career } }),
  chat:            (d)      => api.post("/ai/chat", d),
  resumeScore:     ()       => api.get("/ai/resume-score"),
};

export const adminApi = {
  stats:       ()       => api.get("/admin/stats"),
  users:       (params) => api.get("/admin/users", { params }),
  updateUser:  (id, d)  => api.put(`/admin/users/${id}`, d),
  deleteUser:  (id)     => api.delete(`/admin/users/${id}`),
  reports:     (status) => api.get("/admin/reports", { params: { status } }),
  resolveRep:  (id, d)  => api.put(`/admin/reports/${id}`, d),
  opps:        (params) => api.get("/admin/opportunities", { params }),
  deleteOpp:   (id)     => api.delete(`/admin/opportunities/${id}`),
};
