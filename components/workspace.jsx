"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { LogOut, ArrowRight, LayoutDashboard } from "lucide-react";
import { Book, Booking } from "./booking";
import { Application, Management, Payment, Stats } from "./manage";
import { TechnicianSettings } from "./technician";
import { api, words } from "@/lib/transport";
import {
  ActionForm,
  field,
  optional,
  files,
  Feedback,
  useResource,
} from "./forms";
import { Button } from "./ui/button";
const menus = {
  CUSTOMER: [
    "book",
    "bookings",
    "addresses",
    "payments",
    "disputes",
    "profile",
  ],
  TECHNICIAN: ["bookings", "practice", "disputes", "profile"],
  ADMIN: [
    "overview",
    "bookings",
    "applications",
    "categories",
    "services",
    "users",
    "payments",
    "disputes",
    "audit",
    "profile",
  ],
};
const titles = {
  overview: "Overview",
  book: "Book a service",
  bookings: "Bookings",
  addresses: "Saved addresses",
  payments: "Payments",
  disputes: "Disputes",
  profile: "Account profile",
  practice: "Professional settings",
  applications: "Technician applications",
  categories: "Categories",
  services: "Services",
  users: "User management",
  audit: "Audit history",
};
export default function Workspace({ section, id }) {
  const user = useResource("users/me"),
    router = useRouter(),
    [message, fail] = useState("");
  const me = user.data;
  if (user.busy)
    return (
      <div className="wrap inner">
        <Feedback state={user} />
      </div>
    );
  if (!me)
    return (
      <section className="wrap inner">
        <p className="kicker">YOUR WORKSPACE</p>
        <h1>
          {user.status === 401
            ? "Sign in to continue."
            : "Workspace unavailable."}
        </h1>
        {user.status === 401 ? (
          <>
            <p>Access your bookings, visits and account details.</p>
            <Button asChild>
              <Link
                href="/login"
                onClick={() =>
                  sessionStorage.setItem(
                    "fx_return",
                    location.pathname + location.search,
                  )
                }
              >
                Sign in <ArrowRight size={16} />
              </Link>
            </Button>{" "}
            <Link className="pill" href="/register">
              Create account
            </Link>
          </>
        ) : (
          <Feedback state={user} />
        )}
      </section>
    );
  const list = menus[me.role] || [],
    active = section || (me.role === "ADMIN" ? "overview" : "bookings");
  return (
    <section className="wrap workspace">
      <aside>
        <div className="kicker">
          <LayoutDashboard size={14} /> WORKSPACE
        </div>
        <h3>{me.name}</h3>
        <small>{words(me.role)}</small>
        <nav>
          {list.map((item) => (
            <Link
              key={item}
              aria-current={active === item ? "page" : undefined}
              href={"/workspace/" + item}
            >
              {titles[item]}
            </Link>
          ))}
        </nav>
        <button
          onClick={async () => {
            try {
              await api("auth/logout", "POST", {});
              router.replace("/login");
            } catch (e) {
              fail(e.message);
            }
          }}
        >
          <LogOut size={15} /> Sign out
        </button>
        {message && <p role="alert">{message}</p>}
      </aside>
      <div className="workspace-body">
        <div className="kicker">MY WORKSPACE</div>
        <h1>{titles[active] || "Unavailable"}</h1>
        {!list.includes(active) ? (
          <p>This section is unavailable for your account.</p>
        ) : active === "overview" ? (
          <Stats />
        ) : active === "profile" ? (
          <>
            <p>
              {me.email} · {words(me.role)}
            </p>
            <ActionForm
              path="users/me"
              method="PATCH"
              initial={me}
              fields={[
                field("name", "Name"),
                optional("phone", "Phone", "tel"),
                files("avatar", "Profile image", { optional: true }),
              ]}
              onDone={user.reload}
            />
          </>
        ) : active === "book" ? (
          <Book />
        ) : active === "bookings" && id ? (
          <Booking id={id} me={me} />
        ) : active === "payments" && id ? (
          <Payment me={me} id={id} />
        ) : active === "applications" && id ? (
          <Application id={id} />
        ) : active === "practice" ? (
          <TechnicianSettings me={me} reload={user.reload} />
        ) : (
          <Management key={active} kind={active} me={me} />
        )}
      </div>
    </section>
  );
}
export function PaymentReturn({ cancel }) {
  const [id, set] = useState("");
  useEffect(() => set(sessionStorage.getItem("fx_payment") || ""), []);
  const s = useResource(!cancel && id ? "payments/" + id : null);
  useEffect(() => {
    if (s.data?.status !== "PENDING") return;
    const t = setTimeout(s.reload, 4000);
    return () => clearTimeout(t);
  }, [s.data]);
  return (
    <section className="wrap inner">
      <p className="kicker">STRIPE CHECKOUT</p>
      <h1>
        {cancel
          ? "Checkout cancelled."
          : s.data?.status === "SUCCEEDED"
            ? "Payment confirmed."
            : "Payment status"}
      </h1>
      {cancel ? (
        <p>You can reopen checkout from your booking.</p>
      ) : (
        <>
          <Feedback state={s} />
          <p>
            {s.data
              ? "Current payment status: " + words(s.data.status)
              : "Check your payments for the latest confirmation from Stripe."}
          </p>
        </>
      )}
      <Button asChild>
        <Link href="/workspace/payments">View payments</Link>
      </Button>
    </section>
  );
}
