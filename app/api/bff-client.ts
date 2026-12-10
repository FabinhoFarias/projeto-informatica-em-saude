import { randomUUID } from "node:crypto";

/** URL server-side da API usada pelos adaptadores BFF do Next. */
export function apiOrigin() {
  const configured = process.env.API_BASE_URL?.replace(/\/$/, "");
  const isLocal =
    configured?.startsWith("http://localhost") ||
    configured?.startsWith("http://127.0.0.1");
  if (process.env.VERCEL === "1" && isLocal && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return (
    configured ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : undefined) ??
    "http://localhost:4000"
  );
}

export function apiRequestHeaders(request: Request, json = false) {
  const headers = new Headers({ "X-Request-Id": randomUUID() });
  if (json) headers.set("Content-Type", "application/json");
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("Cookie", cookie);
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("Authorization", authorization);
  return headers;
}

export async function callApi(
  request: Request,
  path: string,
  init: RequestInit,
) {
  const headers = apiRequestHeaders(request, init.body !== undefined);
  new Headers(init.headers).forEach((value, key) => headers.set(key, value));
  return fetch(`${apiOrigin()}${path}`, {
    ...init,
    cache: "no-store",
    headers,
  });
}
