const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function buildUrl(path) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

function formatValidationErrors(details) {
  const messages = details
    .map((item) => {
      if (!item) {
        return null;
      }
      const loc = Array.isArray(item.loc) ? item.loc.filter(Boolean).join(".") : "input";
      const message = item.msg || item.message || "Invalid value";
      return loc ? `${loc} ${message}` : message;
    })
    .filter(Boolean);

  return messages.length ? `Validation error: ${messages.join("; ")}` : null;
}

function getErrorMessage(body, status) {
  const fallback = `Request failed with status ${status}`;
  if (!body) {
    return fallback;
  }
  if (typeof body === "string") {
    return body;
  }
  if (typeof body === "object") {
    if (body.detail) {
      if (Array.isArray(body.detail)) {
        return formatValidationErrors(body.detail) || fallback;
      }
      if (typeof body.detail === "string") {
        return body.detail;
      }
    }
    if (body.message) {
      return body.message;
    }
  }
  return fallback;
}

async function parseResponseBody(response) {
  if (response.status === 204) {
    return null;
  }
  const text = await response.text();
  if (!text) {
    return null;
  }
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch (error) {
      return text;
    }
  }
  return text;
}

async function request(path, options = {}) {
  const headers = {
    Accept: "application/json",
    ...(options.headers || {})
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(buildUrl(path), {
      ...options,
      headers
    });
  } catch (error) {
    throw new ApiError(
      `Network error: ${error?.message || "Unable to reach the API"}`,
      0,
      error
    );
  }

  const body = await parseResponseBody(response);

  if (!response.ok) {
    throw new ApiError(getErrorMessage(body, response.status), response.status, body);
  }

  return body;
}

export function getApiErrorMessage(error) {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error?.message) {
    return error.message;
  }
  return "Unexpected error. Please try again.";
}

export const apiClient = {
  get: (path) => request(path),
  post: (path, body) =>
    request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body) =>
    request(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: "DELETE" })
};
