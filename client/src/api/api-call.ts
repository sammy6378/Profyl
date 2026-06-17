import {
  getAccessToken,
  getPersistedAccessToken,
  useAuthStore,
} from "@/api/store/store";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";

type QueryParams = Record<string, string | number | boolean | null | undefined>;

type ApiCallOptions<TBody> = Omit<RequestInit, "body" | "method"> & {
  body?: TBody;
  method?: "DELETE" | "GET" | "PATCH" | "POST" | "PUT";
  query?: QueryParams;
  token?: string;
};

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(status: number, payload: unknown) {
    super(getErrorMessage(status, payload));
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export async function apiCall<TResponse, TBody = unknown>(
  endpoint: string,
  options: ApiCallOptions<TBody> = {},
) {
  const {
    body,
    headers,
    method = "GET",
    query,
    token: pass,
    ...requestOptions
  } = options;

  const token = options.token ?? getAccessToken() ?? getPersistedAccessToken();
  const availableToken = pass ? pass : token;
  const url = buildUrl(endpoint, query);

  const requestHeaders = {
    ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(availableToken ? { Authorization: `Bearer ${availableToken}` } : {}),
    ...headers,
  };

  const response = await fetch(url, {
    ...requestOptions,
    method,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  const payload = await parseResponse<TResponse>(response);

  if (!response.ok) {
    if (response.status === 401) {
      const authState = useAuthStore.getState();
      const path = `${window.location.pathname}${window.location.search}`;

      if (availableToken || authState.hydrated) {
        authState.signout(path.startsWith("/dashboard") ? path : null);
      }
    }
    throw new ApiError(response.status, payload);
  }

  return payload;
}

export function getRequest<TResponse>(
  endpoint: string,
  options?: Omit<ApiCallOptions<never>, "body" | "method">,
) {
  return apiCall<TResponse, never>(endpoint, { ...options, method: "GET" });
}

export function postRequest<TResponse, TBody>(
  endpoint: string,
  body: TBody,
  options?: Omit<ApiCallOptions<TBody>, "body" | "method">,
) {
  return apiCall<TResponse, TBody>(endpoint, {
    ...options,
    body,
    method: "POST",
  });
}

export function patchRequest<TResponse, TBody>(
  endpoint: string,
  body: TBody,
  options?: Omit<ApiCallOptions<TBody>, "body" | "method">,
) {
  return apiCall<TResponse, TBody>(endpoint, {
    ...options,
    body,
    method: "PATCH",
  });
}

export function deleteRequest<TResponse>(
  endpoint: string,
  options?: Omit<ApiCallOptions<never>, "body" | "method">,
) {
  return apiCall<TResponse, never>(endpoint, { ...options, method: "DELETE" });
}

function buildUrl(endpoint: string, query?: QueryParams) {
  const normalizedEndpoint = endpoint.replace(/^\/+/, "");
  const url = new URL(
    `${API_BASE_URL.replace(/\/+$/, "")}/${normalizedEndpoint}`,
  );

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

async function parseResponse<TResponse>(response: Response) {
  if (response.status === 204) {
    return undefined as TResponse;
  }

  const text = await response.text();

  if (!text) {
    return undefined as TResponse;
  }

  return JSON.parse(text) as TResponse;
}

function getErrorMessage(status: number, payload: unknown) {
  if (isNestError(payload)) {
    return Array.isArray(payload.message)
      ? payload.message.join(", ")
      : payload.message;
  }

  return `API call failed with status ${status}`;
}

function isNestError(
  payload: unknown,
): payload is { message: string | string[] } {
  return (
    typeof payload === "object" && payload !== null && "message" in payload
  );
}
