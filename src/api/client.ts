import axios, {
  type AxiosInstance,
  type AxiosResponse,
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_CONFIG } from "./config";
import type { ErrorResponse } from "./type";
import { storage } from "../utils/storage";

// Custom error class for API errors
export class ApiError extends Error {
  ret_code: number;
  response?: AxiosResponse;

  constructor(ret_code: number, message: string, response?: AxiosResponse) {
    super(message);
    this.name = "ApiError";
    this.ret_code = ret_code;
    this.response = response;
  }
}

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
  paramsSerializer: {
    indexes: null, // This makes arrays serialize as ?tags=a&tags=b instead of ?tags[0]=a&tags[1]=b
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors and check ret_code
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Check if response has ret_code field (skip for blob responses)
    if (
      response.data &&
      typeof response.data === "object"
    ) {
      // 检查 ret_code 或 code 字段
      const errorCode = (response.data as any).ret_code ?? (response.data as any).code;
      const message = (response.data as any).message;

      // 如果存在错误码且不为 0，视为错误
      if (errorCode !== undefined && errorCode !== 0) {
        throw new ApiError(errorCode, message || "Request failed", response);
      }
    }

    return response;
  },
  (error: AxiosError<ErrorResponse>) => {
    // Handle 401 Unauthorized - redirect to login
    if (error.response?.status === 401) {
      storage.clearAuth();
      window.location.href = "/";
    }

    // If response has error data with ret_code and message, use it
    if (error.response?.data && typeof error.response.data === "object") {
      const errorData = error.response.data as ErrorResponse;
      if ((errorData.ret_code !== undefined || errorData.code !== undefined) && "message" in errorData) {
        return Promise.reject(
          new ApiError(errorData.ret_code ?? errorData.code, errorData.message, error.response)
        );
      }
    }

    // Otherwise, return the original axios error
    return Promise.reject(error);
  }
);

export default apiClient;