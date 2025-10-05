// src/lib/api.ts
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE;

const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

// Injecte automatiquement le token JWT s'il existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// crédits de l'utilisateur
let quotaListeners: (() => void)[] = [];

export function subscribeQuotaRefresh(listener: () => void) {
  quotaListeners.push(listener);
  return () => {
    quotaListeners = quotaListeners.filter((l) => l !== listener);
  };
}

export function notifyQuotaRefresh() {
  quotaListeners.forEach((fn) => fn());
}

// --- Auth 

export async function loginUser(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  return data; 
}
export async function registerUser(firstName: string, lastName: string, email: string, password: string) {
  const { data } = await api.post("/auth/register", { firstName, lastName, email, password });
  return data; 
}

export function getGoogleAuthUrl() {
  return `${API_BASE}/api/auth/google`;
}

export async function requestPasswordReset(email: string) {
  const res = await api.post("/auth/forgot", { email });
  return res.data;
}

export async function resetPassword(token: string, email: string, newPassword: string) {
  const res = await api.post("/auth/reset", { token, email, newPassword });
  return res.data;
}

// Entreprises

export async function getEntreprises(params: {
  activite: string;
  lat: number;
  lon: number;
  radius: number;
  insee: string;
}) {
  const res = await api.get("/entreprises", { params });
  return res.data; 
}

export async function getVisitSiteUrl(siren: string): Promise<{ url: string }> {
  const res = await api.get(`/entreprises/${siren}/visit-site`);
  return res.data; 
}

export async function postulerEntreprise(payload: {
  companyName?: string;
  siteWeb?: string;
  siren?: string;
  adresse?: string;
}) {
  const res = await api.post("/postuler", payload);
  return res.data;
}

// Profile

export async function getProfile() {
  const res = await api.get("/profile", {headers: { "Cache-Control": "no-store" } });
  return res.data;
}

export async function updateProfile(formData: FormData) {
  const res = await api.put("/profile", formData, {
    // Ne pas forcer Content-Type ici : axios / browser s'en charge (boundary)
    headers: {
      "Cache-Control": "no-store",
    },
  });
  return res.data;
}

// Villes

export async function getCitySuggestions(query: string) {
  if (!query) return [];
  const res = await api.get(`/cities/autocomplete`, {
    params: { q: query },
    headers: { "Cache-Control": "no-store" },
  });
  return res.data; 

}

export default api;
