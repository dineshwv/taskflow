const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("taskflow_token");
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error("Unable to reach TaskFlow. Check that the backend is running.");
  }

  if (response.status === 401) {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");
    if (!["/login", "/register"].includes(window.location.pathname)) {
      window.location.assign("/login");
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json") ? await response.json() : null;
  if (!response.ok) {
    throw new Error(result?.message || `Request failed (${response.status})`);
  }
  return result;
}

export const api = {
  login: (credentials) =>
    apiRequest("/api/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
  register: (details) =>
    apiRequest("/api/auth/register", { method: "POST", body: JSON.stringify(details) }),
  getProjects: () => apiRequest("/api/projects"),
  createProject: (project) =>
    apiRequest("/api/projects", { method: "POST", body: JSON.stringify(project) }),
  deleteProject: (id) => apiRequest(`/api/projects/${id}`, { method: "DELETE" }),
  getProject: (id) => apiRequest(`/api/projects/${id}`),
  getTasks: (projectId) => apiRequest(`/api/projects/${projectId}/tasks`),
  createTask: (projectId, task) =>
    apiRequest(`/api/projects/${projectId}/tasks`, {
      method: "POST",
      body: JSON.stringify(task),
    }),
  updateTask: (id, task) =>
    apiRequest(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(task) }),
  deleteTask: (id) => apiRequest(`/api/tasks/${id}`, { method: "DELETE" }),
  getDashboard: () => apiRequest("/api/dashboard"),
};
