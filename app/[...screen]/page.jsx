import { Suspense } from "react";
import { notFound } from "next/navigation";
import Catalog from "@/components/catalog";
import Auth from "@/components/auth";
import Workspace, { PaymentReturn } from "@/components/workspace";
export async function generateMetadata({ params }) {
  const { screen } = await params;
  const title = screen[0].replace(/^./, (v) => v.toUpperCase());
  return { title };
}
export default async function Screen({ params }) {
  const { screen } = await params;
  const [kind, id, sub] = screen,
    full = screen.join("/");
  let page;
  if (["services", "technicians"].includes(kind) && screen.length <= 2)
    page = <Catalog key={full} kind={kind} id={id} />;
  else if (
    [
      "login",
      "register",
      "register/technician",
      "verify",
      "forgot",
      "reset",
    ].includes(full)
  )
    page = <Auth key={full} screen={full} />;
  else if (kind === "workspace" && screen.length <= 3)
    page = <Workspace key={full} section={id} id={sub} />;
  else if (["payments/cancel", "payments/success"].includes(full))
    page = <PaymentReturn cancel={id === "cancel"} />;
  else notFound();
  return (
    <Suspense fallback={<p className="wrap inner">Loading…</p>}>
      {page}
    </Suspense>
  );
}
