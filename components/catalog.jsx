"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, ArrowUpRight, UserRound, Clock, MapPin } from "lucide-react";
import { useResource, Feedback, Pager } from "./forms";
import { rows, money } from "@/lib/transport";
import { Button } from "./ui/button";
export default function Catalog({ kind, id }) {
  const tech = kind === "technicians",
    params = useSearchParams();
  const [q, setQ] = useState(params.get("q") || ""),
    [draft, setDraft] = useState(q),
    [cat, setCat] = useState(""),
    [page, setPage] = useState(1);
  const query = new URLSearchParams({ page, limit: 12 });
  if (q) query.set(tech ? "city" : "q", q);
  if (cat && !tech) query.set("category", cat);
  const state = useResource(id ? kind + "/" + id : kind + "?" + query),
    categories = useResource(!id && !tech ? "categories?limit=100" : null),
    reviews = useResource(
      id && tech ? "technicians/" + id + "/reviews?page=" + page : null,
    );
  if (id) {
    const d = state.data;
    return (
      <section className="wrap inner">
        <Link className="textlink" href={"/" + kind}>
          ← Back to {kind}
        </Link>
        <Feedback state={state} />
        {d && (
          <>
            <div className="detail-hero">
              <div>
                <p className="kicker">
                  {tech ? "APPROVED TECHNICIAN" : "HOME SERVICE"}
                </p>
                <h1>{tech ? d.user?.name : d.name}</h1>
                <p>{tech ? d.bio : d.description}</p>
                <p>
                  {tech
                    ? [
                        d.serviceCity,
                        d.experienceYears + " years of experience",
                        d.isAvailable ? "Available" : "Unavailable",
                      ].join(" · ")
                    : money(d.basePrice) +
                      " · " +
                      d.durationMinutes +
                      " minutes"}
                </p>
                <Button asChild>
                  <Link
                    href={
                      tech ? "/services" : "/workspace/book?service=" + d.id
                    }
                  >
                    {tech ? "Find a service" : "Book this service"}{" "}
                    <ArrowUpRight size={16} />
                  </Link>
                </Button>
              </div>
              {(d.imageUrl || d.user?.avatarUrl) && (
                <img src={d.imageUrl || d.user.avatarUrl} alt="" />
              )}
            </div>
            {tech && (
              <>
                <h2>Services offered</h2>
                <div className="row">
                  {d.offeredServices?.map((x) => (
                    <Link
                      className="pill"
                      key={x.service.id}
                      href={"/services/" + x.service.id}
                    >
                      {x.service.name}
                    </Link>
                  ))}
                </div>
                <h2>Weekly availability</h2>
                {d.availability?.length ? (
                  d.availability.map((a) => (
                    <p key={a.id}>
                      {
                        [
                          "Sunday",
                          "Monday",
                          "Tuesday",
                          "Wednesday",
                          "Thursday",
                          "Friday",
                          "Saturday",
                        ][a.dayOfWeek]
                      }{" "}
                      · {a.startTime}–{a.endTime} (Asia/Dhaka)
                    </p>
                  ))
                ) : (
                  <p>No hours published.</p>
                )}
                <h2>Customer reviews</h2>
                <Feedback state={reviews} />
                {rows(reviews.data).map((r) => (
                  <article className="surface" key={r.id}>
                    <strong>{r.rating}/5</strong>
                    <p>{r.comment}</p>
                  </article>
                ))}
                {reviews.data && !rows(reviews.data).length && (
                  <p>No reviews yet.</p>
                )}
                <Pager data={reviews.data} page={page} setPage={setPage} />
              </>
            )}
          </>
        )}
      </section>
    );
  }
  return (
    <section className="wrap inner">
      <div className="kicker">
        <span className="line" />
        {tech ? "THE DIRECTORY" : "THE CATALOG"}
      </div>
      <h1>{tech ? "Meet the technicians." : "Find your service."}</h1>
      <p className="intro">
        {tech
          ? "Explore approved professionals by service city."
          : "Choose the right care for your home, then select a time that works for you."}
      </p>
      <form
        className="filters"
        onSubmit={(e) => {
          e.preventDefault();
          setQ(draft.trim());
          setPage(1);
        }}
      >
        <Search size={19} />
        <input
          aria-label={tech ? "City" : "Search services"}
          placeholder={tech ? "Search by city" : "Search services"}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        {!tech && (
          <select
            aria-label="Filter by category"
            value={cat}
            onChange={(e) => {
              setCat(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {rows(categories.data).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        <Button size="small">Search</Button>
      </form>
      <Feedback state={state} />
      <div className="catalog-grid">
        {rows(state.data).map((d, i) => (
          <Link
            key={d.id}
            href={"/" + kind + "/" + d.id}
            className="catalog-card"
          >
            {tech ? (
              <div className="avatar">
                {d.user?.avatarUrl ? (
                  <img src={d.user.avatarUrl} alt="" />
                ) : (
                  <UserRound />
                )}
              </div>
            ) : (
              <img
                className="cat-img"
                src={
                  d.imageUrl ||
                  ["/living-room.jpg", "/kitchen.jpg", "/lighting.jpg"][i % 3]
                }
                alt=""
              />
            )}
            <div className="catalog-body">
              <h3>
                {tech ? d.user?.name : d.name} <ArrowUpRight size={17} />
              </h3>
              <p>{tech ? d.bio : d.description}</p>
              <div className="meta">
                {tech ? (
                  <>
                    <MapPin />
                    {d.serviceCity}
                  </>
                ) : (
                  <>
                    <Clock />
                    {d.durationMinutes} min · {money(d.basePrice)}
                  </>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
      {state.data && !rows(state.data).length && (
        <div className="notice">
          No {kind} match this search.{" "}
          {q || cat ? (
            <button
              onClick={() => {
                setQ("");
                setDraft("");
                setCat("");
                setPage(1);
              }}
            >
              Clear filters
            </button>
          ) : (
            "Check back as listings become available."
          )}
        </div>
      )}
      <Pager data={state.data} page={page} setPage={setPage} />
    </section>
  );
}
