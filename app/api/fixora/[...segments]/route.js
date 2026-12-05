import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
const origin =
  process.env.FIXORA_API_URL || "https://fixora-backend-teal.vercel.app/api/v1";
const sessions = new Set(["auth/login", "auth/google", "auth/refresh-token"]);
const reply = (message, status) =>
  NextResponse.json(
    { success: false, message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
async function forward(req, { params }) {
  const { segments } = await params;
  if (segments.some((s) => !/^[-a-zA-Z0-9]+$/.test(s)))
    return reply("Invalid path.", 400);
  const path = segments.join("/");
  if (path === "payments/webhook")
    return reply("Stripe delivers webhooks to the backend.", 404);
  if (
    req.method !== "GET" &&
    req.headers.get("origin") &&
    req.headers.get("origin") !==
      new URL(req.url).protocol + "//" + req.headers.get("host")
  )
    return reply("Origin mismatch.", 403);
  const headers = new Headers();
  const access = req.cookies.get("fx_access")?.value;
  if (access) headers.set("Authorization", "Bearer " + access);
  let body;
  if (req.method !== "GET") {
    if (["auth/logout", "auth/refresh-token"].includes(path)) {
      const refreshToken = req.cookies.get("fx_refresh")?.value;
      if (!refreshToken && path === "auth/refresh-token")
        return reply("Sign in to continue.", 401);
      body = JSON.stringify({ refreshToken });
      headers.set("Content-Type", "application/json");
    } else {
      const type = req.headers.get("content-type");
      if (type) headers.set("content-type", type);
      body = await req.arrayBuffer();
    }
  }
  try {
    const res = await fetch(
      origin.replace(/\/$/, "") + "/" + path + new URL(req.url).search,
      {
        method: req.method,
        headers,
        body,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(30000),
      },
    );
    const data = await res
      .json()
      .catch(() => ({
        success: false,
        message: "The backend returned an unexpected response.",
      }));
    const tokens = sessions.has(path) && res.ok ? data.data : null;
    if (tokens) data.data = { signedIn: true };
    const out = NextResponse.json(data, {
      status: res.status,
      headers: { "Cache-Control": "private, no-store" },
    });
    const options = {
      httpOnly: true,
      secure: new URL(req.url).protocol === "https:",
      sameSite: "lax",
      path: "/",
    };
    if (tokens) {
      out.cookies.set("fx_access", tokens.accessToken, {
        ...options,
        maxAge: 900,
      });
      out.cookies.set("fx_refresh", tokens.refreshToken, {
        ...options,
        maxAge: 604800,
      });
    }
    if (path === "auth/logout") {
      out.cookies.delete("fx_access");
      out.cookies.delete("fx_refresh");
    }
    return out;
  } catch {
    return reply("Could not reach Fixora. Try again in a moment.", 502);
  }
}
export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
