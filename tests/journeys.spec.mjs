import { test, expect } from "@playwright/test";
async function login(page, role) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(role + "@example.test");
  await page.getByLabel("Password", { exact: true }).fill("demo-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/workspace/);
}
test("landing, responsive navigation and persistent themes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "A home that works for you." }),
  ).toBeVisible();
  for (const theme of ["light", "slate", "dark"]) {
    await page.getByLabel("Color theme").selectOption(theme);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByLabel("Toggle navigation").click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Services", exact: true })
    .click();
  await expect(page).toHaveURL(/services$/);
});
test("catalog search and empty state", async ({ page }) => {
  await page.goto("/services");
  await expect(page.getByText("Cooling inspection")).toBeVisible();
  await page.getByRole("textbox", { name: "Search services" }).fill("absent");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(
    page.getByText("No services match", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByText("Cooling inspection").click();
  await expect(
    page.getByRole("link", { name: "Book this service" }),
  ).toBeVisible();
});
test("customer signs in, books a visit and sees the timeline", async ({
  page,
}) => {
  await login(page, "customer");
  await page.getByRole("link", { name: "Book a service", exact: true }).click();
  await page.getByLabel("Service", { exact: true }).selectOption("service-1");
  await page.getByLabel("Address", { exact: true }).selectOption("home");
  await page.getByLabel("Preferred start").fill("2030-05-12T12:00");
  await page.getByLabel("Describe the issue").fill("Cooling check");
  await page.getByRole("button", { name: "Request visit" }).click();
  await expect(page.getByText("Visit timeline")).toBeVisible();
});
test("technician assignment actions", async ({ page }) => {
  await login(page, "technician");
  await page.getByText("View details").click();
  await page
    .getByRole("button", { name: "Accept assignment", exact: true })
    .click();
  await page
    .locator("form")
    .getByRole("button", { name: "Accept assignment", exact: true })
    .click();
  await expect(page.getByText("Visit timeline")).toBeVisible();
});
test("administrator dashboard and user list", async ({ page }) => {
  await login(page, "admin");
  await expect(page.getByText("Payments by status")).toBeVisible();
  await page.getByRole("link", { name: "User management" }).click();
  await expect(page.getByText("dana@example.test")).toBeVisible();
});
test("session tokens stay out of browser JSON and are HTTP-only", async ({
  request,
}) => {
  const res = await request.post("/api/fixora/auth/login", {
    data: { email: "customer@example.test", password: "demo-password" },
  });
  expect((await res.json()).data).toEqual({ signedIn: true });
  expect(
    (await request.storageState()).cookies.every((c) => c.httpOnly),
  ).toBeTruthy();
  expect(
    (await (await request.get("/api/fixora/users/me")).json()).data.role,
  ).toEqual("CUSTOMER");
});
test("private workspace, cross-origin mutations and webhook boundary", async ({
  page,
  request,
}) => {
  await page.goto("/workspace");
  await expect(
    page.getByRole("heading", { name: "Sign in to continue." }),
  ).toBeVisible();
  expect(
    (
      await request.post("/api/fixora/auth/login", {
        headers: { origin: "https://other.example" },
        data: {},
      })
    ).status(),
  ).toBe(403);
  expect(
    (await request.post("/api/fixora/payments/webhook", { data: {} })).status(),
  ).toBe(404);
});
test("new customer verifies the emailed token before login", async ({
  page,
}) => {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Morgan");
  await page.getByLabel("Email address").fill("morgan@example.test");
  await page.getByLabel("Password", { exact: true }).fill("demo-password");
  await page.getByRole("button", { name: "Create customer account" }).click();
  await expect(page).toHaveURL(/verify$/);
  await page
    .getByLabel("Token from your verification email")
    .fill("a".repeat(64));
  await page.getByRole("button", { name: "Verify email", exact: true }).click();
  await expect(page).toHaveURL(/login$/);
});
test("customer cannot use admin controls", async ({ page }) => {
  await login(page, "customer");
  await page.goto("/workspace/users");
  await expect(
    page.getByText("This section is unavailable for your account."),
  ).toBeVisible();
});
test("Stripe checkout cancellation returns to account payments", async ({
  page,
}) => {
  await login(page, "customer");
  await page.goto("/payments/cancel");
  await page.getByRole("link", { name: "View payments" }).click();
  await expect(page.getByText("No payments to show yet.")).toBeVisible();
});
