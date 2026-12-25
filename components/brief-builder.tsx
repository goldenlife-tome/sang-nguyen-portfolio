"use client";

import { useId, useRef, useState } from "react";

type Status = "idle" | "copied" | "failed";

const FIELD_CLASS =
  "mt-2 w-full rounded-control border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus-visible:border-primary";

export function BriefBuilder({ areas, note }: { areas: string[]; note: string }) {
  const id = useId();
  const outputRef = useRef<HTMLTextAreaElement>(null);
  const [values, setValues] = useState({ area: "", goal: "", systems: "", timeline: "" });
  const [status, setStatus] = useState<Status>("idle");

  const update = (key: keyof typeof values) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    setStatus("idle");
  };

  const lines = [
    values.area && `Engagement area: ${values.area}`,
    values.goal.trim() && `Goal: ${values.goal.trim()}`,
    values.systems.trim() && `Systems involved: ${values.systems.trim()}`,
    values.timeline.trim() && `Timeline notes: ${values.timeline.trim()}`,
  ].filter(Boolean) as string[];
  const brief = lines.join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setStatus("copied");
    } catch {
      outputRef.current?.select();
      setStatus("failed");
    }
  };

  return (
    <div className="rounded-image border border-border bg-surface p-6 sm:p-10">
      <h2 className="font-display text-2xl font-bold tracking-tight">Project brief builder</h2>
      <p className="mt-2 max-w-xl text-muted-foreground text-pretty">{note}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()} noValidate>
          <div>
            <label htmlFor={`${id}-area`} className="text-sm font-semibold">Engagement area</label>
            <select id={`${id}-area`} value={values.area} onChange={update("area")} className={FIELD_CLASS}>
              <option value="">Select an area</option>
              {areas.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
              <option value="Not sure yet">Not sure yet</option>
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-goal`} className="text-sm font-semibold">Goal</label>
            <textarea id={`${id}-goal`} rows={3} value={values.goal} onChange={update("goal")} className={FIELD_CLASS} placeholder="What would you like to achieve?" />
          </div>
          <div>
            <label htmlFor={`${id}-systems`} className="text-sm font-semibold">Systems involved</label>
            <input id={`${id}-systems`} type="text" value={values.systems} onChange={update("systems")} className={FIELD_CLASS} placeholder="Platforms, applications, data sources" />
          </div>
          <div>
            <label htmlFor={`${id}-timeline`} className="text-sm font-semibold">Timeline notes</label>
            <input id={`${id}-timeline`} type="text" value={values.timeline} onChange={update("timeline")} className={FIELD_CLASS} placeholder="Key dates or constraints" />
          </div>
        </form>

        <div className="flex flex-col">
          <label htmlFor={`${id}-output`} className="text-sm font-semibold">Your brief</label>
          <textarea
            id={`${id}-output`}
            ref={outputRef}
            readOnly
            rows={9}
            value={brief}
            placeholder="Your brief appears here as you fill in the fields."
            className={`${FIELD_CLASS} flex-1 resize-none font-mono text-sm`}
          />
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={copy}
              disabled={!brief}
              className="inline-flex min-h-12 items-center justify-center rounded-control bg-primary px-6 text-[0.9375rem] font-semibold text-primary-foreground transition-colors hover:bg-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              Copy to clipboard
            </button>
            <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
              {status === "copied" && "Copied to your clipboard. Nothing was sent."}
              {status === "failed" && "Your browser blocked copying. The brief is selected; press Ctrl or Cmd + C."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
