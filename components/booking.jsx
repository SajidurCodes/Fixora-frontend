"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useResource,
  ActionForm,
  Tool,
  Feedback,
  field,
  optional,
  select,
  files,
  fromList,
} from "./forms";
import { date, money, words } from "@/lib/transport";
import { Button } from "./ui/button";
export function Book() {
  const router = useRouter(),
    query = useSearchParams();
  return (
    <>
      <p>
        Select a service and address, then choose a start time in your local
        time zone.
      </p>
      <Link href="/workspace/addresses" className="textlink">
        Manage addresses →
      </Link>
      <ActionForm
        path="bookings"
        button="Request visit"
        initial={{ serviceId: query.get("service") || "" }}
        fields={[
          fromList("serviceId", "Service", "services?limit=100"),
          fromList("addressId", "Address", "addresses"),
          field("scheduledStart", "Preferred start", "datetime-local"),
          field("issueDescription", "Describe the issue", "textarea"),
        ]}
        onDone={(b) => router.push("/workspace/bookings/" + b.id)}
      />
    </>
  );
}
export function Booking({ id, me }) {
  const path = "bookings/" + id,
    s = useResource(path),
    b = s.data;
  if (!b) return <Feedback state={s} />;
  const role = me.role,
    tech = role === "TECHNICIAN",
    customer = role === "CUSTOMER",
    admin = role === "ADMIN",
    early = ["PENDING", "ASSIGNED", "ACCEPTED"].includes(b.status),
    props = { onDone: s.reload },
    next = {
      ASSIGNED: "ACCEPTED",
      ACCEPTED: "IN_PROGRESS",
      IN_PROGRESS: "COMPLETED",
    }[b.status];
  return (
    <>
      <Link href="/workspace/bookings" className="textlink">
        ← All bookings
      </Link>
      <div className="summary-card">
        <span className="pill">{words(b.status)}</span>
        <h2>{b.bookingNumber}</h2>
        <p>{b.issueDescription}</p>
        <div className="stat-grid">
          <div>
            <small>Scheduled visit</small>
            <strong>{date(b.scheduledStart)}</strong>
          </div>
          <div>
            <small>Booking price</small>
            <strong>{money(b.price)}</strong>
          </div>
          <div>
            <small>Address at booking</small>
            <strong>
              {[
                b.addressSnapshot?.addressLine,
                b.addressSnapshot?.area,
                b.addressSnapshot?.city,
              ]
                .filter(Boolean)
                .join(", ")}
            </strong>
          </div>
        </div>
      </div>
      <h3>Visit timeline</h3>
      <ol className="timeline">
        {b.statusHistory?.map((h) => (
          <li key={h.id}>
            <strong>{words(h.toStatus)}</strong> · {date(h.createdAt)}
            {h.note && <p>{h.note}</p>}
          </li>
        ))}
      </ol>
      {admin && b.status === "PENDING" && (
        <Tool
          title="Assign technician"
          path={path + "/assignment"}
          method="PATCH"
          fields={[
            fromList(
              "technicianId",
              "Technician",
              "technicians?limit=100&service=" + b.serviceId,
            ),
          ]}
          {...props}
        />
      )}
      {customer && early && (
        <Tool
          title="Reschedule visit"
          path={path + "/schedule"}
          method="PATCH"
          fields={[field("scheduledStart", "New start time", "datetime-local")]}
          {...props}
        />
      )}
      {tech && next && (
        <Tool
          title={
            {
              ACCEPTED: "Accept assignment",
              IN_PROGRESS: "Start work",
              COMPLETED: "Complete visit",
            }[next]
          }
          path={path + "/status"}
          method="PATCH"
          transform={() => ({ status: next })}
          {...props}
        />
      )}
      {tech && b.status === "ASSIGNED" && (
        <Tool
          title="Decline assignment"
          path={path + "/status"}
          method="PATCH"
          fields={[field("reason", "Reason")]}
          transform={(v) => ({ ...v, status: "PENDING" })}
          {...props}
        />
      )}
      {((customer && early) ||
        (admin &&
          [
            "PENDING",
            "ASSIGNED",
            "ACCEPTED",
            "IN_PROGRESS",
            "COMPLETED",
          ].includes(b.status))) && (
        <Tool
          title="Cancel booking"
          path={path + "/status"}
          method="PATCH"
          confirm="Cancel this booking?"
          fields={[field("reason", "Reason for cancellation")]}
          transform={(v) => ({ ...v, status: "CANCELLED" })}
          {...props}
        />
      )}
      {b.media?.length > 0 && (
        <div className="gallery">
          {b.media.map((m) => (
            <a key={m.id} href={m.fileUrl} target="_blank" rel="noreferrer">
              <img src={m.fileUrl} alt={words(m.type) + " photo"} />
            </a>
          ))}
        </div>
      )}
      {!admin && (
        <>
          <Tool
            title="Upload visit photos"
            path={path + "/media"}
            fields={[
              select(
                "type",
                "Photo type",
                tech ? ["BEFORE", "AFTER"] : ["ISSUE"],
              ),
              files("photos", "Photos", { multiple: true }),
            ]}
            {...props}
          />
          <Tool
            title="Open a dispute"
            path={path + "/disputes"}
            fields={[
              field("reason", "Reason"),
              optional("description", "Describe the problem", "textarea"),
            ]}
            {...props}
          />
        </>
      )}
      {customer && b.status === "COMPLETED" && (
        <ActionForm
          path="payments"
          button="Pay with Stripe"
          transform={() => ({ bookingId: id })}
          onDone={(p) => {
            const url = new URL(p.checkoutUrl);
            if (url.origin !== "https://checkout.stripe.com")
              throw Error("Unexpected checkout destination.");
            sessionStorage.setItem("fx_payment", p.id);
            location.assign(url.href);
          }}
        />
      )}
      {customer && b.status === "PAID" && (
        <>
          <Tool
            title={b.review ? "Edit review" : "Write a review"}
            method={b.review ? "PATCH" : "POST"}
            path={path + "/review"}
            fields={[
              field("rating", "Rating (1–5)", "number", { min: 1, max: 5 }),
              optional("comment", "Comment", "textarea"),
            ]}
            initial={b.review || {}}
            {...props}
          />
          {b.review && (
            <Tool
              title="Remove review"
              method="DELETE"
              path={path + "/review"}
              confirm="Remove this review?"
              {...props}
            />
          )}
        </>
      )}
    </>
  );
}
