"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  Tool,
  field,
  optional,
  select,
  files,
  fromList,
  useResource,
  Feedback,
  Pager,
} from "./forms";
import { money, date, words, rows } from "@/lib/transport";
const address = [
  field("label", "Label"),
  field("addressLine", "Street address"),
  field("area", "Area or district"),
  field("city", "City"),
  optional("postalCode", "Postal code"),
  optional("isDefault", "Default address", "boolean"),
];
const common = [
  field("name", "Name"),
  field("slug", "URL slug"),
  optional("description", "Description", "textarea"),
  optional("isActive", "Active", "boolean"),
];
const category = [
  ...common,
  files("icon", "Category icon", { optional: true }),
];
const service = [
  ...common.filter((f) => f.name !== "description"),
  field("description", "Description", "textarea"),
  field("basePrice", "Price (USD)", "number", { min: 0.5, step: 0.01 }),
  field("durationMinutes", "Duration in minutes", "number", {
    min: 1,
    max: 1440,
  }),
  fromList("categoryId", "Category", "categories?limit=100"),
  files("image", "Service photo", { optional: true }),
];
const defs = { addresses: address, categories: category, services: service };
export function Management({ kind, me }) {
  const [page, setPage] = useState(1),
    [filter, filterBy] = useState("");
  const routes = {
    users: "admin/users",
    applications: "admin/technicians",
    audit: "admin/audit-logs",
  };
  const base = routes[kind] || kind;
  const path =
    base +
    (kind === "addresses"
      ? ""
      : "?page=" +
        page +
        (filter
          ? "&" +
            new URLSearchParams({ [kind === "users" ? "q" : "status"]: filter })
          : ""));
  const state = useResource(path),
    items = rows(state.data);
  const names = {
    addresses: "address",
    categories: "category",
    services: "service",
  };
  return (
    <>
      {defs[kind] && (
        <Tool
          title={"Add " + names[kind]}
          path={base}
          fields={defs[kind]}
          onDone={state.reload}
        />
      )}
      {["applications", "users"].includes(kind) && (
        <form
          className="filters"
          onSubmit={(e) => {
            e.preventDefault();
            filterBy(new FormData(e.currentTarget).get("q"));
            setPage(1);
          }}
        >
          {kind === "users" ? (
            <input
              name="q"
              placeholder="Search users by name or email"
              aria-label="Search users"
            />
          ) : (
            <select name="q" aria-label="Verification status">
              <option value="">All applications</option>
              {["PENDING", "APPROVED", "REJECTED"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          )}
          <button>Filter</button>
        </form>
      )}
      <Feedback state={state} />
      {state.data && !items.length && (
        <p className="notice">No {kind} to show yet.</p>
      )}
      {items.map((d) => (
        <article className="record" key={d.id}>
          <div className="record-top">
            <div>
              <small>
                {words(
                  d.status ||
                    d.verificationStatus ||
                    d.role ||
                    d.entityType ||
                    kind,
                )}
              </small>
              <h3>
                {d.name ||
                  d.user?.name ||
                  d.label ||
                  d.bookingNumber ||
                  d.reason ||
                  d.action ||
                  (kind === "payments" ? money(d.amount) : "Record")}
              </h3>
              <p>
                {d.email ||
                  d.user?.email ||
                  [d.addressLine, d.city].filter(Boolean).join(", ") ||
                  d.description ||
                  date(d.scheduledStart || d.createdAt)}
              </p>
            </div>
            {["bookings", "payments", "applications"].includes(kind) && (
              <Link className="pill" href={"/workspace/" + kind + "/" + d.id}>
                View details ↗
              </Link>
            )}
          </div>
          {defs[kind] && (
            <>
              <Tool
                title={"Edit " + names[kind]}
                method="PATCH"
                path={base + "/" + d.id}
                fields={defs[kind]}
                initial={d}
                onDone={state.reload}
              />
              <Tool
                title={"Remove " + names[kind]}
                method="DELETE"
                path={base + "/" + d.id}
                confirm={"Remove this " + names[kind] + "?"}
                onDone={state.reload}
              />
            </>
          )}
          {kind === "users" && (
            <>
              <Tool
                title="Change role"
                method="PATCH"
                path={base + "/" + d.id + "/role"}
                fields={[
                  select("role", "Role", ["CUSTOMER", "TECHNICIAN", "ADMIN"]),
                ]}
                initial={d}
                confirm="Change this account's role?"
                onDone={state.reload}
              />
              <Tool
                title={d.isBanned ? "Unban user" : "Ban user"}
                method="PATCH"
                path={base + "/" + d.id + "/ban"}
                transform={() => ({ isBanned: !d.isBanned })}
                confirm="Change sign-in access for this user?"
                onDone={state.reload}
              />
              <Tool
                title="Delete user"
                method="DELETE"
                path={base + "/" + d.id}
                confirm="Soft-delete this account?"
                onDone={state.reload}
              />
            </>
          )}
          {kind === "disputes" && (
            <>
              <p>{d.resolution}</p>
              {me.role === "ADMIN" &&
                ["OPEN", "UNDER_REVIEW"].includes(d.status) && (
                  <Tool
                    title="Update dispute"
                    method="PATCH"
                    path={"disputes/" + d.id}
                    fields={
                      d.status === "OPEN"
                        ? [select("status", "Next status", ["UNDER_REVIEW"])]
                        : [
                            select("status", "Decision", [
                              "RESOLVED",
                              "REJECTED",
                            ]),
                            field("resolution", "Resolution", "textarea"),
                            optional("paymentId", "Payment ID for a refund"),
                            optional(
                              "refundAmount",
                              "Refund amount (USD)",
                              "number",
                              { min: 0.01, step: 0.01 },
                            ),
                          ]
                    }
                    onDone={state.reload}
                  />
                )}
            </>
          )}
          {kind === "audit" && (
            <details>
              <summary>Event details</summary>
              <dl>
                <dt>Entity ID</dt>
                <dd>{d.entityId}</dd>
                <dt>Actor</dt>
                <dd>{d.actorId || "System"}</dd>
              </dl>
              <pre>
                {JSON.stringify(
                  { before: d.oldValue, after: d.newValue },
                  null,
                  2,
                )}
              </pre>
            </details>
          )}
        </article>
      ))}
      <Pager data={state.data} page={page} setPage={setPage} />
    </>
  );
}
export function Application({ id }) {
  const base = "admin/technicians/" + id,
    s = useResource(base),
    d = s.data;
  return (
    <>
      <Feedback state={s} />
      {d && (
        <>
          <h2>{d.user?.name}</h2>
          <p>
            {d.serviceCity} · {words(d.verificationStatus)}
          </p>
          <p>{d.bio}</p>
          <h3>Submitted documents</h3>
          {d.documents?.map((doc) => (
            <a
              className="pill"
              key={doc.id}
              href={doc.fileUrl}
              target="_blank"
              rel="noreferrer"
            >
              {words(doc.type)} ↗
            </a>
          ))}
          {d.verificationStatus === "PENDING" && (
            <Tool
              title="Review application"
              path={base + "/verification"}
              method="PATCH"
              fields={[
                select("status", "Decision", ["APPROVED", "REJECTED"]),
                optional(
                  "reason",
                  "Reason (required for rejection)",
                  "textarea",
                ),
              ]}
              onDone={s.reload}
            />
          )}
        </>
      )}
    </>
  );
}
export function Payment({ id, me }) {
  const s = useResource("payments/" + id),
    d = s.data,
    requestId = useRef("");
  return (
    <>
      <Feedback state={s} />
      {d && (
        <div className="summary-card">
          <small>{words(d.status)}</small>
          <h2>{money(d.amount)}</h2>
          <p>Payment ID · {d.id}</p>
          <p>Refunded · {money(d.refundedAmount || 0)}</p>
          <Link className="pill" href={"/workspace/bookings/" + d.bookingId}>
            View booking ↗
          </Link>
          {d.receiptUrl && (
            <a
              className="pill"
              href={d.receiptUrl}
              target="_blank"
              rel="noreferrer"
            >
              Stripe receipt ↗
            </a>
          )}
          {me.role === "ADMIN" &&
            ["SUCCEEDED", "REFUNDED"].includes(d.status) &&
            Number(d.amount) > Number(d.refundedAmount || 0) && (
              <Tool
                title="Issue refund"
                confirm="Submit this refund to Stripe?"
                path={"payments/" + id + "/refunds"}
                fields={[
                  optional(
                    "amount",
                    "Amount (blank for remaining balance)",
                    "number",
                    { min: 0.01, step: 0.01 },
                  ),
                ]}
                transform={(v) => {
                  requestId.current ||= crypto.randomUUID();
                  return { ...v, requestId: requestId.current };
                }}
                onDone={() => {
                  requestId.current = "";
                  s.reload();
                }}
              />
            )}
        </div>
      )}
    </>
  );
}
export function Stats() {
  const s = useResource("admin/dashboard-stats"),
    d = s.data;
  return (
    <>
      <Feedback state={s} />
      {d && (
        <>
          <div className="stat-grid">
            {[
              ["Users", d.users],
              ["Technicians", d.technicians],
              ["Bookings", d.bookings.reduce((n, b) => n + b._count, 0)],
            ].map(([t, n]) => (
              <div key={t}>
                <small>{t}</small>
                <strong>{n}</strong>
              </div>
            ))}
          </div>
          <h3>Payments by status</h3>
          {d.payments.length ? (
            d.payments.map((p) => (
              <p key={p.status}>
                {words(p.status)} · {p._count} payments · {money(p._sum.amount)}
              </p>
            ))
          ) : (
            <p>No payments yet.</p>
          )}
        </>
      )}
    </>
  );
}
