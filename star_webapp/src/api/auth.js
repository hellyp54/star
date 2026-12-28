// src\api\auth.js
import axios from "axios";

// const base_url = "https://api.promodata.com.au";
// const apiBaseUrl = import.meta.env.DEV ? "/promo-api" : base_url;
const base_url = import.meta.env.VITE_API_BASE_URL;
const apiBaseUrl = base_url;

const getStoredTokenData = () => {
  if (typeof window === "undefined" || typeof localStorage === "undefined")
    return null;
  try {
    const stored = localStorage.getItem("tokenData");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) return null;
  try {
    const response = await axios.post(
      `${apiBaseUrl}/refreshToken`,
      { token: refreshToken },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data?.payload?.accessToken || null;
  } catch (error) {
    console.log("Failed to refresh token:", error);
    return null;
  }
};

// 1. WITH TOKEN
export const apiToken = axios.create({
  baseURL: `${apiBaseUrl}/`,
  headers: {
    "Content-Type": "application/json",
  },
});

apiToken.interceptors.request.use(
  (config) => {
    const currentTokenData = getStoredTokenData();
    const token = currentTokenData?.accessToken || import.meta.env.VITE_PROMO_API_TOKEN;
    if (!token) {
      return Promise.reject(new Error("Authentication token is missing."));
    }
    config.headers["x-auth-token"] = token;
    return config;
  },
  (error) => Promise.reject(error)
);

apiToken.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;
      const currentTokenData = getStoredTokenData();
      const newAccessToken = await refreshAccessToken(
        currentTokenData?.refreshToken,
      );

      if (newAccessToken && currentTokenData) {
        currentTokenData.accessToken = newAccessToken;
        localStorage.setItem("tokenData", JSON.stringify(currentTokenData));

        originalRequest.headers["x-auth-token"] = newAccessToken;
        return axios.request(originalRequest);
      }
    }
    return Promise.reject(error);
  },
);

// 2. WITHOUT TOKEN
export const apiNoToken = axios.create({
  baseURL: `${apiBaseUrl}/`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const imgBaseUrl = base_url.replace(/\/+$/, "");

export const getImageUrl = (path) => {
  if (!path) return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${imgBaseUrl}${cleanPath}`;
};