import type { ApiResponse, ApiErrorPayload } from "./types";

export class ApiError extends Error {
  status: number;
  details?: ApiErrorPayload;

  constructor(status: number, message: string, details?: ApiErrorPayload) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: HeadersInit;
  isFormData?: boolean;
};

async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  let body: BodyInit | undefined;

  if (options.body !== undefined) {
    if (options.isFormData && options.body instanceof FormData) {
      body = options.body;
    } else {
      headers.set("content-type", "application/json");
      body = JSON.stringify(options.body);
    }
  }

  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body,
    credentials: "include",
    cache: "no-store",
  });

  const raw = await response.text();

  let parsed: ApiResponse<T> | null = null;
  if (raw) {
    try {
      parsed = JSON.parse(raw) as ApiResponse<T>;
    } catch {
      throw new ApiError(response.status, "Unexpected response from server");
    }
  }

  if (!response.ok || !parsed?.success) {
    const message = parsed?.error?.message ?? "Request failed";
    throw new ApiError(response.status, message, parsed?.error);
  }

  return parsed.data;
}

export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, body?: unknown, isFormData = false) =>
    request<T>(url, { method: "POST", body, isFormData }),
  patch: <T>(url: string, body?: unknown) => request<T>(url, { method: "PATCH", body }),
  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};
