"use client";
import { useEffect, useState } from "react";
import {
  ActionForm,
  Tool,
  select,
  field,
  files,
  useResource,
  Feedback,
  loadOptions,
} from "./forms";
import { docTypes } from "./auth";
import { Button } from "./ui/button";
import { api, words } from "@/lib/transport";
const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export function TechnicianSettings({ me, reload }) {
  const profile = me.technicianProfile;
  const [services, setServices] = useState([]),
    [loadError, fail] = useState("");
  useEffect(() => {
    loadOptions("services?limit=100")
      .then(setServices)
      .catch((e) => fail(e.message));
  }, []);
  const detail = useResource(
    profile?.verificationStatus === "APPROVED"
      ? "technicians/" + profile.id
      : null,
  );
  if (!profile) return <p>No technician profile is linked to this account.</p>;
  return (
    <>
      <div className="summary-card">
        <small>Application status</small>
        <h2>{words(profile.verificationStatus)}</h2>
        {profile.rejectionReason && <p>{profile.rejectionReason}</p>}
      </div>
      {profile.verificationStatus === "REJECTED" && (
        <Tool
          title="Resubmit documents"
          path="technicians/me/documents"
          fields={[
            select("documentType", "Document type", docTypes),
            files("documents", "Replacement document"),
          ]}
          onDone={reload}
        />
      )}
      <Feedback state={detail} />
      {!detail.busy && !detail.error && (
        <>
          <Tool
            title="Update professional profile"
            path="technicians/me"
            method="PATCH"
            initial={detail.data || {}}
            fields={[
              field("serviceCity", "Service city"),
              field("experienceYears", "Years of experience", "number", {
                min: 0,
                max: 80,
              }),
              field("bio", "Professional bio", "textarea"),
              field("isAvailable", "Accepting work", "boolean"),
            ]}
            onDone={detail.reload}
          />
          {profile.verificationStatus !== "APPROVED" ? (
            <p>Your schedule editor opens after approval.</p>
          ) : loadError ? (
            <p className="error">{loadError}</p>
          ) : (
            <details className="tool">
              <summary>Edit services and weekly hours</summary>
              <Schedule
                key={profile.id + JSON.stringify(detail.data?.availability)}
                data={detail.data}
                services={services}
                saved={detail.reload}
              />
            </details>
          )}
        </>
      )}
    </>
  );
}
function Schedule({ data, services, saved }) {
  const [chosen, choose] = useState(
      (data?.offeredServices || []).map((x) => x.service.id),
    ),
    [slots, set] = useState(
      (data?.availability || []).map(({ dayOfWeek, startTime, endTime }) => ({
        dayOfWeek,
        startTime,
        endTime,
      })),
    ),
    [msg, note] = useState(""),
    [busy, work] = useState(false);
  function patch(i, v) {
    set(slots.map((s, j) => (j === i ? { ...s, ...v } : s)));
  }
  return (
    <form
      className="action-form"
      onSubmit={async (e) => {
        e.preventDefault();
        work(true);
        try {
          await api("technicians/me", "PATCH", {
            serviceIds: chosen,
            availability: slots,
          });
          note("Schedule saved.");
          saved();
        } catch (e) {
          note(e.message);
        } finally {
          work(false);
        }
      }}
    >
      <h3>Services offered</h3>
      {services.map((s) => (
        <label className="check" key={s.id}>
          <input
            type="checkbox"
            checked={chosen.includes(s.id)}
            onChange={(e) =>
              choose(
                e.target.checked
                  ? [...chosen, s.id]
                  : chosen.filter((x) => x !== s.id),
              )
            }
          />
          {s.name}
        </label>
      ))}
      <h3>Weekly hours · Asia/Dhaka</h3>
      {slots.map((s, i) => (
        <div className="slot" key={i}>
          <select
            aria-label="Day"
            value={s.dayOfWeek}
            onChange={(e) => patch(i, { dayOfWeek: Number(e.target.value) })}
          >
            {days.map((d, j) => (
              <option key={d} value={j}>
                {d}
              </option>
            ))}
          </select>
          {["startTime", "endTime"].map((k) => (
            <input
              aria-label={k}
              key={k}
              required
              type="time"
              value={s[k]}
              onChange={(e) => patch(i, { [k]: e.target.value })}
            />
          ))}
          <button
            type="button"
            onClick={() => set(slots.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <Button
        variant="outline"
        type="button"
        onClick={() =>
          set([
            ...slots,
            { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" },
          ])
        }
      >
        Add time slot
      </Button>
      <p>Saving replaces the service and weekly-hour selections shown here.</p>
      {msg && <p role="status">{msg}</p>}
      <Button disabled={busy}>Save schedule</Button>
    </form>
  );
}
