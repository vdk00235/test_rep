export const base = ["localhost", "127.0.0.1"].includes(location.hostname)
  ? "/api/v1"
  : "https://api.rshqiq.com/api/v1";
export const asset = (path: string) =>
  path?.startsWith("/api/") ? base.replace(/\/api\/v1$/, "") + path : path;
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
  }
}
let pending: Promise<string> | undefined;
function csrf() {
  return (pending ??= api("/auth/csrf")
    .then((x) => x.csrf_token)
    .finally(() => (pending = undefined)));
}
// The local preview has one DB connection. Queue reads before starting their timeouts.
const reads: { priority: number; start: () => void }[] = [];
let running = false;
function nextRead() {
  if (running || !reads.length) return;
  running = true;
  reads
    .sort((a, b) => a.priority - b.priority)
    .shift()!
    .start();
}
function previewRead(path: string, run: () => Promise<Response>) {
  const priority =
    path === "/auth/me"
      ? 0
      : path.startsWith("/services/")
        ? 1
        : path.startsWith("/services?")
          ? 2
          : path.startsWith("/categories")
            ? 5
            : 3;
  return new Promise<Response>((resolve, reject) => {
    reads.push({
      priority,
      start: () => {
        run()
          .then(resolve, reject)
          .finally(() => {
            running = false;
            nextRead();
          });
      },
    });
    queueMicrotask(nextRead);
  });
}
export async function api(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
  key?: string,
): Promise<any> {
  const language = document.documentElement.lang || "ar";
  const catalog =
    method === "GET" &&
    /^\/(services|platforms|categories)(\/|\?|$)/.test(path);
  if (catalog) {
    const locale = ["en", "ku"].includes(language) ? language : "ar";
    path += (path.includes("?") ? "&" : "?") + "locale=" + locale;
  }
  const headers = new Headers({ "Accept-Language": language });
  const preview =
    import.meta.env.DEV && import.meta.env.VITE_SOURCE_CATALOG === "true";
  if (
    method !== "GET" &&
    !["/quotes", "/auth/password/reset-confirm"].includes(path)
  )
    headers.set("X-CSRF-Token", await csrf());
  if (key) headers.set("Idempotency-Key", key);
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart)
    headers.set("Content-Type", "application/json");
  const request = () =>
    fetch(base + path, {
      headers,
      credentials: "include",
      method,
      body: multipart ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(
        path === "/customer-assistant" ? 130000 : path === "/auth/me" ? 10000 : preview && catalog ? 90000 : 45000,
      ),
    });
  const res = await (preview && catalog
    ? previewRead(path, request)
    : request());
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("/auth/"))
      window.dispatchEvent(new Event("session-expired"));
    throw new ApiError(
      data?.error?.message ||
        (typeof data?.detail === "string"
          ? data.detail
          : data?.detail?.[0]?.msg) ||
        res.statusText,
      res.status,
      data?.error?.code,
    );
  }
  if (
    (path === "/auth/me" && !data?.id) ||
    (path === "/auth/csrf" && !data?.csrf_token) ||
    (path === "/auth/login" &&
      data?.authenticated !== true &&
      data?.requires_verification !== true) ||
    (path === "/auth/verification/verify" && data?.verified !== true) ||
    (path.startsWith("/auth/") && res.status !== 204 && !data)
  )
    throw new ApiError("Invalid authentication response", 502);
  if (path === "/auth/logout") localStorage.removeItem("customer-layout");
  return data;
}
