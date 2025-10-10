// src/setupAxios.ts
import axios from "axios";

// Prod’da aynı origin üzerinden /api kullan (Caddy zaten /api -> backend'e proxyliyor)
const sameOriginBase = `${window.location.origin}/api`;

// Eğer build'te VITE_API_URL veriyorsan onu kullan; yoksa same-origin /api
const baseURL =
  (import.meta as any)?.env?.VITE_API_URL?.replace(/\/$/, "") || sameOriginBase;

axios.defaults.baseURL = baseURL;
axios.defaults.withCredentials = true; // cookie/JWT için gerekli
axios.defaults.headers.common["Content-Type"] = "application/json";

console.log("[axios] baseURL =", axios.defaults.baseURL);
