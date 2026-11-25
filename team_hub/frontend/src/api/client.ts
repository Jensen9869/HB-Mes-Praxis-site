import { env } from "../config/env";
import { ApiResponse, AppApiError } from "../types/api";
import { mockApiAdapter } from "./mock/mockAdapter";

export class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = env.API_BASE_URL.replace(/\/$/, "");
  }

  public setToken(token: string | null): void {
    this.token = token;
  }

  public getToken(): string | null {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    timeoutMs = 15000,
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
    const headers = new Headers(options.headers || {});

    if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    if (this.token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${this.token}`);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: options.signal || controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = `HTTP Error ${response.status}: ${response.statusText}`;
        let errorCode = `HTTP_${response.status}`;
        let errorDetails: unknown = null;

        try {
          const errorJson = await response.json();
          if (errorJson.message) errorMessage = errorJson.message;
          if (errorJson.code) errorCode = errorJson.code;
          if (errorJson.details) errorDetails = errorJson.details;
          if (errorJson.errors) errorDetails = errorJson.errors;
        } catch {
          // Ignore JSON parse failure on non-JSON error responses
        }

        throw new AppApiError(
          errorMessage,
          response.status,
          errorCode,
          undefined,
          errorDetails,
        );
      }

      const json: ApiResponse<T> = await response.json();
      return json.data;
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      if (err instanceof AppApiError) {
        throw err;
      }
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new AppApiError(
          "Request timed out. Please check your connection and retry.",
          408,
          "TIMEOUT",
        );
      }
      throw new AppApiError(
        err instanceof Error ? err.message : "Network request failed",
        0,
        "NETWORK_ERROR",
      );
    }
  }

  public get<T>(
    endpoint: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<T> {
    let url = endpoint;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          searchParams.append(key, String(val));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += (url.includes("?") ? "&" : "?") + queryString;
      }
    }
    return this.request<T>(url, { method: "GET" });
  }

  public post<T>(
    endpoint: string,
    body?: unknown,
    timeoutMs?: number,
  ): Promise<T> {
    return this.request<T>(
      endpoint,
      {
        method: "POST",
        body: body instanceof FormData ? body : JSON.stringify(body),
      },
      timeoutMs,
    );
  }

  public patch<T>(endpoint: string, body?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  public delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }
}

export const apiClient = new ApiClient();
