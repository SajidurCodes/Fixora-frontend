"use client";
import { useEffect, useRef, useState } from "react";
import { api, rows } from "@/lib/transport";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./ui/accordion";
import { Button } from "./ui/button";
export function useResource(path) {
  const [version, reload] = useState(0),
    [state, set] = useState({ key: "", data: null, error: "", busy: true });
  useEffect(() => {
    if (!path) return;
    let live = true;
    set({ key: path, data: null, error: "", busy: true });
    api(path)
      .then((data) => live && set({ key: path, data, error: "", busy: false }))
      .catch(
        (e) =>
          live &&
          set({
            key: path,
            data: null,
            error: e.message,
            status: e.status,
            busy: false,
          }),
      );
    return () => {
      live = false;
    };
  }, [path, version]);
  return {
    ...(state.key === path
      ? state
      : { data: null, error: "", busy: Boolean(path) }),
    reload: () => reload((v) => v + 1),
  };
}
export async function loadOptions(path) {
  const first = await api(path);
  let items = rows(first);
  for (let i = 2; i <= (first?.meta?.totalPages || 1); i++)
    items = items.concat(
      rows(await api(path + (path.includes("?") ? "&" : "?") + "page=" + i)),
    );
  return items;
}
export const field = (name, label, type = "text", extra = {}) => ({
  name,
  label,
  type,
  ...extra,
});
export const optional = (name, label, type = "text", extra = {}) =>
  field(name, label, type, { optional: true, ...extra });
export const select = (name, label, options, extra = {}) =>
  field(name, label, "select", { options, ...extra });
export const files = (name, label, extra = {}) =>
  field(name, label, "file", extra);
export const fromList = (name, label, source, extra = {}) =>
  field(name, label, "lookup", { source, ...extra });
const optionLabel = (o) =>
  o.name ||
  o.user?.name ||
  o.bookingNumber ||
  [o.label, o.addressLine, o.city].filter(Boolean).join(", ") ||
  o.email ||
  o.id;
function Lookup({ f, initial }) {
  const [options, set] = useState([]),
    [error, fail] = useState(""),
    [retry, again] = useState(0);
  useEffect(() => {
    let live = true;
    fail("");
    loadOptions(f.source)
      .then((o) => live && set(o))
      .catch((e) => live && fail(e.message));
    return () => {
      live = false;
    };
  }, [f.source, retry]);
  return (
    <>
      <select
        aria-label={f.label}
        name={f.name}
        defaultValue={initial || ""}
        required={!f.optional}
        key={options.map((o) => o.id).join(",")}
      >
        <option value="">Choose {f.label.toLowerCase()}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {optionLabel(o)}
          </option>
        ))}
      </select>
      {error && (
        <span role="alert">
          {error}{" "}
          <button type="button" onClick={() => again(retry + 1)}>
            Retry
          </button>
        </span>
      )}
    </>
  );
}
export function ActionForm({
  title,
  fields = [],
  path,
  method = "POST",
  initial = {},
  onDone,
  transform,
  confirm,
  button,
  children,
}) {
  const [busy, working] = useState(false),
    [error, fail] = useState(""),
    [message, success] = useState("");
  const pending = useRef(false);
  async function submit(e) {
    e.preventDefault();
    if (pending.current) return;
    if (confirm && !window.confirm(confirm)) return;
    const input = new FormData(e.currentTarget),
      payload = {},
      uploads = new FormData();
    let fileCount = 0;
    fail("");
    success("");
    pending.current = true;
    working(true);
    try {
      for (const f of fields) {
        const value = input.get(f.name);
        if (f.type === "file") {
          for (const file of input.getAll(f.name)) {
            if (file.size) {
              if (file.size > 4 * 1024 * 1024)
                throw Error("Choose images smaller than 4 MB.");
              uploads.append(f.name, file);
              fileCount++;
            }
          }
          continue;
        }
        if (value == null || value === "") continue;
        payload[f.name] =
          f.type === "number"
            ? Number(value)
            : f.type === "datetime-local"
              ? new Date(value).toISOString()
              : f.type === "boolean"
                ? value === "true"
                : value;
      }
      if (fileCount > 5) throw Error("Choose at most five images.");
      if (
        fileCount &&
        [...uploads.values()].reduce((n, f) => n + f.size, 0) > 4 * 1024 * 1024
      )
        throw Error("Choose images totaling under 4 MB per request.");
      const data = transform ? await transform(payload) : payload;
      if (fileCount) uploads.set("data", JSON.stringify(data));
      const result = await api(
        path,
        method,
        method === "DELETE" ? undefined : fileCount ? uploads : data,
      );
      success("Saved successfully.");
      await onDone?.(result);
    } catch (e) {
      fail(e.message);
    } finally {
      pending.current = false;
      working(false);
    }
  }
  return (
    <form className="action-form" onSubmit={submit}>
      {title && <h3>{title}</h3>}
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          {f.optional && <small>Optional</small>}
          {f.type === "lookup" ? (
            <Lookup f={f} initial={initial[f.name]} />
          ) : f.type === "select" || f.type === "boolean" ? (
            <select
              aria-label={f.label}
              name={f.name}
              defaultValue={initial[f.name] ?? f.defaultValue ?? ""}
              required={!f.optional}
            >
              <option value="">Choose…</option>
              {(f.type === "boolean"
                ? [
                    ["true", "Yes"],
                    ["false", "No"],
                  ]
                : f.options
              ).map((o) => (
                <option
                  key={Array.isArray(o) ? o[0] : o}
                  value={Array.isArray(o) ? o[0] : o}
                >
                  {Array.isArray(o) ? o[1] : String(o).replaceAll("_", " ")}
                </option>
              ))}
            </select>
          ) : f.type === "textarea" ? (
            <textarea
              name={f.name}
              required={!f.optional}
              defaultValue={initial[f.name] ?? ""}
              rows={3}
            />
          ) : (
            <input
              name={f.name}
              type={f.type}
              accept={
                f.type === "file"
                  ? "image/png,image/jpeg,image/webp"
                  : undefined
              }
              multiple={f.multiple}
              defaultValue={
                f.type === "file"
                  ? undefined
                  : (initial[f.name] ?? f.defaultValue ?? "")
              }
              required={!f.optional}
              min={f.min}
              max={f.max}
              step={f.step}
              minLength={f.minLength}
              autoComplete={f.autoComplete}
            />
          )}
        </label>
      ))}
      {children}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="success">
          {message}
        </p>
      )}
      <Button disabled={busy} variant={confirm ? "outline" : "default"}>
        {busy ? "Working…" : button || title || "Save changes"}
      </Button>
    </form>
  );
}
export function Tool({ title, ...props }) {
  return (
    <Accordion type="single" collapsible className="tool">
      <AccordionItem value="action">
        <AccordionTrigger>{title}</AccordionTrigger>
        <AccordionContent>
          <ActionForm button={title} {...props} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
export function Feedback({ state }) {
  return state.busy ? (
    <p role="status" className="notice">
      Loading…
    </p>
  ) : state.error ? (
    <div className="notice error" role="alert">
      {state.error} <button onClick={state.reload}>Try again</button>
    </div>
  ) : null;
}
export function Pager({ data, page, setPage }) {
  const count = data?.meta?.totalPages || 0;
  return count > 1 ? (
    <div className="pager">
      <Button
        variant="outline"
        size="small"
        disabled={page <= 1}
        onClick={() => setPage(page - 1)}
      >
        Previous
      </Button>
      <span>
        Page {page} of {count}
      </span>
      <Button
        variant="outline"
        size="small"
        disabled={page >= count}
        onClick={() => setPage(page + 1)}
      >
        Next
      </Button>
    </div>
  ) : null;
}
