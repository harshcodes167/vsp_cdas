import axios from "axios";
import type {
  DashboardStats,
  DelayData,
  DelayEntryFormData,
  EquipmentMaster,
  User,
  ChartData,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("vsp_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  login: async (empNo: string, password: string) => {
    const { data } = await api.post<{ token: string; user: User }>("/auth/login", { empNo, password });
    return data;
  },
  me: async () => {
    const { data } = await api.get<User>("/auth/me");
    return data;
  },
  changePassword: async (payload: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
    const { data } = await api.post<{ message: string }>("/auth/change-password", payload);
    return data;
  },
};

export const userApi = {
  list: async () => {
    const { data } = await api.get<User[]>("/users");
    return data;
  },
  create: async (form: Omit<User, "id" | "isFirstLogin">) => {
    const { data } = await api.post<User>("/users", form);
    return data;
  },
  update: async (id: string, form: Partial<Omit<User, "id">>) => {
    const { data } = await api.put<User>(`/users/${id}`, form);
    return data;
  },
};

export const equipmentApi = {
  shops: async () => {
    const { data } = await api.get<Array<{ shopCode: string; shopDesc: string }>>("/equipment/shops");
    return data;
  },
  list: async (params?: Record<string, string>) => {
    const { data } = await api.get<EquipmentMaster[]>("/equipment", { params });
    return data;
  },
  byShop: async (shopCode: string) => {
    const { data } = await api.get<Array<{ eqptCode: string; eqptName: string }>>("/equipment/by-shop", { params: { shopCode } });
    return data;
  },
  byEquipment: async (shopCode: string, eqptCode: string) => {
    const { data } = await api.get<Array<{ subEqptCode: string; subEqptName: string }>>("/equipment/by-equipment", {
      params: { shopCode, eqptCode },
    });
    return data;
  },
  create: async (form: Omit<EquipmentMaster, "id">) => {
    const { data } = await api.post<EquipmentMaster>("/equipment", form);
    return data;
  },
  update: async (id: string, form: Partial<Omit<EquipmentMaster, "id">>) => {
    const { data } = await api.put<EquipmentMaster>(`/equipment/${id}`, form);
    return data;
  },
  remove: async (id: string) => {
    const { data } = await api.delete(`/equipment/${id}`);
    return data;
  },
};

export const delayApi = {
  create: async (form: DelayEntryFormData) => {
    const { data } = await api.post<DelayData>("/delays", form);
    return data;
  },
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<{ items: DelayData[]; total: number }>("/delays", { params });
    return data;
  },
  exportCsv: async (params?: Record<string, string | number>) => {
    const response = await api.get("/delays/export/csv", { params, responseType: "blob" });
    return response.data;
  },
  exportExcel: async (params?: Record<string, string | number>) => {
    const response = await api.get("/delays/export/excel", { params, responseType: "blob" });
    return response.data;
  },
};

export const dashboardApi = {
  stats: async () => {
    const { data } = await api.get<DashboardStats>("/dashboard/stats");
    return data;
  },
  charts: async (params?: Record<string, string>) => {
    const { data } = await api.get<ChartData>("/dashboard/charts", { params });
    return data;
  },
};
