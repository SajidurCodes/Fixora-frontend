// Isolated test backend. Requests made by these tests never reach the deployed API.
import http from "node:http";
const service = {
  id: "service-1",
  name: "Cooling inspection",
  description: "Indoor air system visit",
  durationMinutes: 60,
  basePrice: "25.00",
};
const booking = {
  id: "visit-1",
  bookingNumber: "BK-DEMO",
  status: "ASSIGNED",
  price: 25,
  serviceId: service.id,
  issueDescription: "Cooling check",
  statusHistory: [],
  media: [],
  addressSnapshot: { city: "London" },
};
const paged = (items) => ({
  items,
  meta: { page: 1, total: items.length, totalPages: 1 },
});
http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost"),
      path = url.pathname.replace("/api/v1/", "");
    const role = req.headers.authorization?.replace("Bearer token-", "");
    let status = 200,
      data = null,
      message = "OK";
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const text = Buffer.concat(chunks).toString();
    const body = text.startsWith("{") ? JSON.parse(text) : {};
    if (path === "/health") data = true;
    else if (
      path === "auth/login" ||
      path === "auth/google" ||
      path === "auth/refresh-token"
    ) {
      const r =
        path === "auth/refresh-token"
          ? body.refreshToken?.replace("refresh-", "")
          : body.email?.split("@")[0].toUpperCase() || "CUSTOMER";
      if (!r) {
        status = 401;
        message = "Sign in.";
      } else data = { accessToken: "token-" + r, refreshToken: "refresh-" + r };
    } else if (
      path === "auth/logout" ||
      path === "auth/email-verifications" ||
      path === "auth/password-reset-requests" ||
      path === "auth/password-resets"
    )
      data = null;
    else if (path === "auth/register") {
      data = { id: "test-user" };
      status = 201;
    } else if (path === "services" && req.method === "GET")
      data = paged(url.searchParams.get("q") === "absent" ? [] : [service]);
    else if (path === "services/service-1" && req.method === "GET")
      data = service;
    else if (path === "categories" && req.method === "GET")
      data = paged([{ id: "c", name: "Climate" }]);
    else if (path === "technicians" && req.method === "GET") data = paged([]);
    else if (!role) {
      status = 401;
      message = "Sign in required.";
    } else if (path === "users/me")
      data = {
        id: "user",
        name: "Test " + role,
        role,
        email: role.toLowerCase() + "@example.test",
        technicianProfile: { id: "profile", verificationStatus: "PENDING" },
      };
    else if (path === "addresses")
      data =
        req.method === "GET"
          ? [
              {
                id: "home",
                label: "Home",
                city: "London",
                addressLine: "Studio Lane",
              },
            ]
          : { id: "home" };
    else if (path === "bookings")
      data = req.method === "GET" ? paged([booking]) : booking;
    else if (path === "bookings/visit-1") data = booking;
    else if (path === "bookings/visit-1/status")
      data = { ...booking, status: body.status };
    else if (path === "admin/dashboard-stats")
      data = {
        users: 3,
        technicians: 1,
        bookings: [{ status: "ASSIGNED", _count: 1 }],
        payments: [],
      };
    else if (path === "admin/users")
      data = paged([
        {
          id: "target",
          name: "Dana",
          email: "dana@example.test",
          role: "CUSTOMER",
        },
      ]);
    else if (
      path === "disputes" ||
      path === "payments" ||
      path === "admin/audit-logs" ||
      path === "admin/technicians"
    )
      data = paged([]);
    else {
      status = 404;
      message = "Unknown test route.";
    }
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify({ success: status < 400, message, data }));
  })
  .listen(3181, "127.0.0.1");
