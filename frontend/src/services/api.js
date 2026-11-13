import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Interceptor to attach Bearer token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("aqds_auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Dynamic mapping for all 6 DeepPCB defect classes
export const DEFECT_CLASS_MAP = {
  short: {
    label: "Short Circuit",
    badge: "High",
    color: "text-[#C24A4A] bg-[#FFF0F0] border-[#F1D4D4]",
    stroke: "#FF3344",
    bgBadge: "bg-red-100 text-red-800 border-red-200",
  },
  open: {
    label: "Open Circuit",
    badge: "Critical",
    color: "text-[#C24A4A] bg-[#FFF0F0] border-[#F1D4D4]",
    stroke: "#E52535",
    bgBadge: "bg-red-100 text-red-800 border-red-200",
  },
  pin_hole: {
    label: "Pin Hole",
    badge: "Medium",
    color: "text-[#B56B23] bg-[#FFF7EA] border-[#F1DEC5]",
    stroke: "#D98A3D",
    bgBadge: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  mousebite: {
    label: "Mousebite",
    badge: "Low",
    color: "text-[#16847F] bg-[#EAF8F7] border-[#BFE6E2]",
    stroke: "#1FA9A3",
    bgBadge: "bg-teal-100 text-teal-800 border-teal-200",
  },
  spur: {
    label: "Copper Spur",
    badge: "Low",
    color: "text-[#6C4FD2] bg-[#F5F2FB] border-[#E4E0EA]",
    stroke: "#6C4FD2",
    bgBadge: "bg-purple-100 text-purple-800 border-purple-200",
  },
  spurious_copper: {
    label: "Spurious Copper",
    badge: "Medium",
    color: "text-[#B56B23] bg-[#FFF7EA] border-[#F1DEC5]",
    stroke: "#E07A18",
    bgBadge: "bg-orange-100 text-orange-800 border-orange-200",
  },
};

// ==========================================
// AUTH SERVICE
// ==========================================
export const authService = {
  async login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    if (res.data.token) {
      localStorage.setItem("aqds_auth_token", res.data.token);
      localStorage.setItem("aqds_user", JSON.stringify(res.data.user));
    }
    return res.data;
  },

  async register(name, email, password) {
    const res = await api.post("/auth/register", { name, email, password });
    if (res.data.token) {
      localStorage.setItem("aqds_auth_token", res.data.token);
      localStorage.setItem("aqds_user", JSON.stringify(res.data.user));
    }
    return res.data;
  },

  logout() {
    localStorage.removeItem("aqds_auth_token");
    localStorage.removeItem("aqds_user");
  },

  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("aqds_user"));
    } catch {
      return null;
    }
  },
};

// ==========================================
// INSPECTION SERVICE
// ==========================================
export const inspectionService = {
  async uploadInspection(file, onProgress = () => {}) {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post("/inspections", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percent);
          }
        },
      });
      return res.data;
    } catch (err) {
      throw err;
    }
  },

  async getInspections(params = {}) {
    try {
      const res = await api.get("/inspections", { params });
      return res.data;
    } catch (err) {
      console.error("[API] Failed to fetch inspections:", err.message);
      return { data: [], pagination: { total: 0 } };
    }
  },

  async getInspectionById(id) {
    const res = await api.get(`/inspections/${id}`);
    return res.data;
  },

  async submitReview(id, reviewData) {
    const res = await api.post(`/inspections/${id}/review`, reviewData);
    return res.data;
  },

  async updateFindingDecision(id, findingId, decision) {
    try {
      const res = await api.patch(`/inspections/${id}/findings/${findingId}`, { decision });
      return res.data;
    } catch (err) {
      console.error(`[API] Failed to update finding ${findingId} decision:`, err.message);
      return { success: false, error: err.message };
    }
  },

  async getReport(id) {
    const res = await api.get(`/inspections/${id}/report`);
    return res.data;
  },
};

// ==========================================
// ANALYTICS SERVICE
// ==========================================
export const analyticsService = {
  async getDashboardStats() {
    try {
      const res = await api.get("/dashboard/stats");
      return res.data;
    } catch (err) {
      console.error("[API] Could not fetch dashboard stats:", err.message);
      return [];
    }
  },

  async getRecentInspections() {
    try {
      const res = await api.get("/dashboard/recent-inspections");
      return res.data;
    } catch (err) {
      console.error("[API] Could not fetch recent inspections:", err.message);
      return [];
    }
  },

  async getOverview() {
    const res = await api.get("/analytics/overview");
    return res.data;
  },

  async getDefects() {
    const res = await api.get("/analytics/defects");
    return res.data;
  },
};

export default api;
