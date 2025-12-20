type ApiErrorDetails = {
  status: number;
  url: string;
  body?: unknown;
};

export class ApiError extends Error {
  details: ApiErrorDetails;

  constructor(message: string, details: ApiErrorDetails) {
    super(message);
    this.name = "ApiError";
    this.details = details;
  }
}

async function parseBody(res: Response): Promise<unknown> {
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return res.json();
  const text = await res.text();
  return text;
}

export async function apiGet<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
  });

  const body = await parseBody(res);

  if (!res.ok) {
    throw new ApiError(`GET ${url} failed (${res.status})`, { status: res.status, url, body });
  }
  return body as T;
}

export async function apiPost<T>(url: string, payload?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });

  const body = await parseBody(res);

  if (!res.ok) {
    throw new ApiError(`POST ${url} failed (${res.status})`, { status: res.status, url, body });
  }
  return body as T;
}
