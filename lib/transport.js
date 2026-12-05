let refreshing;
async function send(path, method, body) {
  const multipart = body instanceof FormData;
  const response = await fetch("/api/fixora/" + path, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: body && !multipart ? { "Content-Type": "application/json" } : {},
    body: body ? (multipart ? body : JSON.stringify(body)) : undefined,
  });
  const data = await response
    .json()
    .catch(() => ({
      message: "The service is unavailable. Please try again.",
    }));
  if (!response.ok) {
    const message = [
      data.message,
      ...(data.errors || []).map((e) =>
        [e.path, e.message].filter(Boolean).join(": "),
      ),
    ]
      .filter(Boolean)
      .join(" · ");
    throw Object.assign(new Error(message || "Request failed"), {
      status: response.status,
    });
  }
  return data.data;
}
export async function api(path, method = "GET", body) {
  try {
    return await send(path, method, body);
  } catch (e) {
    if (e.status !== 401 || path.startsWith("auth/")) throw e;
    refreshing ??= send("auth/refresh-token", "POST", {}).finally(() => {
      refreshing = undefined;
    });
    try {
      await refreshing;
    } catch {
      throw e;
    }
    return send(path, method, body);
  }
}
export const rows = (d) => (Array.isArray(d) ? d : d?.items || []);
export const money = (v) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    v,
  );
export const date = (v) =>
  v
    ? new Date(v).toLocaleString("en", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
export const words = (v) =>
  String(v ?? "")
    .replaceAll("_", " ")
    .toLowerCase();
