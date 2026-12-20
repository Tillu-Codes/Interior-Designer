import { site } from "@/config/site";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import {
  BUDGETS,
  MESSAGE_MAX,
  PROJECT_TYPES,
  TIMELINES,
  inquirySchema,
  type InquiryInput,
} from "@shared/inquiry";
import { ArrowRight, Check, Loader2, X } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Reveal, SectionHead } from "./Reveal";

export interface ContactPrefill {
  id: number;
  palette?: string;
  message?: string;
  projectType?: (typeof PROJECT_TYPES)[number];
}

type Values = {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  timeline: string;
  message: string;
  website: string;
};

const EMPTY: Values = { name: "", email: "", phone: "", projectType: "", budget: "", timeline: "", message: "", website: "" };

type FieldName = keyof Omit<Values, "website">;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="label mt-2 flex items-start gap-2 text-[#b3261e]">
      <span aria-hidden className="mt-[3px] block h-2 w-2 shrink-0 bg-[#b3261e]" />
      {message}
    </p>
  );
}

interface ChipGroupProps {
  legend: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  errorId: string;
}

function ChipGroup({ legend, options, value, onChange, error, errorId }: ChipGroupProps) {
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="label mb-3">
        {legend} <span className="text-stone">(required)</span>
      </legend>
      <div role="radiogroup" aria-label={legend} aria-invalid={!!error} className="flex flex-wrap gap-2">
        {options.map(option => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option)}
              className={cn(
                "label flex min-h-[46px] items-center gap-2 border-[1.5px] border-ink-deep px-4 py-2 transition-all duration-150",
                selected
                  ? "bg-ink-deep text-concrete shadow-[3px_3px_0_0_#ff5a1f]"
                  : "bg-transparent hover:-translate-y-0.5 hover:bg-signal/70"
              )}>
              {selected && <Check className="h-3.5 w-3.5 text-signal" aria-hidden strokeWidth={3} />}
              {option}
            </button>
          );
        })}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

interface ContactProps {
  prefill: ContactPrefill | null;
}

export function Contact({ prefill }: ContactProps) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const [values, setValues] = useState<Values>(EMPTY);
  const [palette, setPalette] = useState("");
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const [serverError, setServerError] = useState("");
  const [reference, setReference] = useState("");
  const [sentTo, setSentTo] = useState("");

  const submit = trpc.inquiry.submit.useMutation();
  const status = submit.isPending ? "loading" : reference ? "success" : serverError ? "error" : "idle";

  // Messages and palettes arriving from other sections (configurator, portfolio).
  useEffect(() => {
    if (!prefill) return;
    if (prefill.palette !== undefined) setPalette(prefill.palette);
    if (prefill.projectType) setValues(v => (v.projectType ? v : { ...v, projectType: prefill.projectType! }));
    if (prefill.message) {
      setValues(v => {
        if (v.message.includes(prefill.message!)) return v;
        return { ...v, message: v.message.trim() ? `${v.message.trim()}\n\n${prefill.message}` : prefill.message! };
      });
    }
    // A fresh enquiry replaces any previous confirmation
    if (reference) {
      setReference("");
      submit.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill?.id]);

  const parsed = useMemo(
    () => inquirySchema.safeParse({ ...values, phone: values.phone, palette: palette || undefined }),
    [values, palette]
  );
  const errors = useMemo(() => {
    const map: Partial<Record<FieldName, string>> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldName;
        if (key && !map[key]) map[key] = issue.message;
      }
    }
    return map;
  }, [parsed]);

  const show = (field: FieldName) => (attempted || touched[field] ? errors[field] : undefined);
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues(v => ({ ...v, [key]: value }));
  const blur = (field: FieldName) => setTouched(t => ({ ...t, [field]: true }));

  const onSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setAttempted(true);
      setServerError("");
      if (!parsed.success) {
        // move focus to the first invalid control
        window.requestAnimationFrame(() => {
          const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
          const focusable = invalid?.matches("input, textarea") ? invalid : invalid?.querySelector<HTMLElement>("button");
          focusable?.focus();
          focusable?.scrollIntoView({ block: "center", behavior: "smooth" });
        });
        return;
      }
      const payload: InquiryInput = parsed.data;
      submit.mutate(payload, {
        onSuccess: data => {
          setReference(data.reference);
          setSentTo(payload.email);
          setValues(EMPTY);
          setPalette("");
          setTouched({});
          setAttempted(false);
          window.setTimeout(() => successRef.current?.focus(), 80);
        },
        onError: error => {
          const code = error.data?.code;
          if (code === "TOO_MANY_REQUESTS") setServerError(error.message);
          else if (code === "BAD_REQUEST") setServerError("Some details didn't pass our checks. Please review the form and try again.");
          else if (/fetch|network|failed to/i.test(error.message))
            setServerError("We couldn't reach the studio's server. Check your connection and try again.");
          else setServerError(error.message || "Something went wrong on our side. Please try again.");
        },
      });
    },
    [parsed, submit]
  );

  const resetAll = () => {
    setReference("");
    setServerError("");
    submit.reset();
  };

  const id = (name: string) => `${uid}-${name}`;
  const msgLen = values.message.length;

  return (
    <section id="contact" className="bg-grain-light relative py-20 sm:py-28 lg:py-36">
      <div className="wrap">
        <SectionHead
          index="07"
          label="Contact"
          aside={`Reply ${site.responseTime}`}
          title={
            <>
              Tell us about
              <br />
              the room<span className="text-signal">.</span>
            </>
          }
        />

        <div className="mt-12 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-14">
          <aside className="lg:col-span-5">
            <Reveal>
              <p className="label text-stone">What happens next</p>
              <ol className="mt-5 divide-y divide-ink/25 border-y border-ink/25">
                {[
                  ["01", "We read every message", "A designer, not an inbox, reads what you send."],
                  ["02", "A reply in two working days", "With a few questions, or a time for a call."],
                  ["03", "A first idea and a fixed fee", "Before any commitment from either side."],
                ].map(([n, t, d]) => (
                  <li key={n} className="grid grid-cols-[3rem_1fr] gap-4 py-5">
                    <span className="label font-bold text-signal [-webkit-text-stroke:0.6px_#1c1c1b]">{n}</span>
                    <div>
                      <p className="display-sm !text-[1.3rem] uppercase">{t}</p>
                      <p className="mt-1 text-stone">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <p className="label text-stone">Write directly</p>
                <a
                  href={`mailto:${site.email}`}
                  className="display-sm mt-2 inline-block break-all underline decoration-signal decoration-[3px] underline-offset-[6px] hover:bg-signal">
                  {site.email}
                </a>
              </div>
              <div>
                <p className="label text-stone">Studio hours</p>
                <p className="mt-2 text-[1.05rem]">{site.hours}</p>
                <p className="label mt-1 text-stone">Site visits by appointment</p>
              </div>
            </Reveal>
          </aside>

          <Reveal className="lg:col-span-7" delay={0.05}>
            <div className="relative border-[1.5px] border-ink-deep bg-paper p-5 shadow-[10px_10px_0_0_#1c1c1b] sm:p-9">
              <span className="reg left-2 top-2" aria-hidden />
              <span className="reg bottom-2 right-2" aria-hidden />

              {status === "success" ? (
                <div role="status" className="py-4 sm:py-8">
                  <span className="flex h-14 w-14 items-center justify-center bg-signal text-ink-deep">
                    <Check className="h-8 w-8" strokeWidth={3} aria-hidden />
                  </span>
                  <h3
                    ref={successRef}
                    tabIndex={-1}
                    className="display-md mt-6 !text-[clamp(2rem,5vw,3.8rem)] uppercase outline-none">
                    Request received.
                  </h3>
                  <p className="label mt-4 inline-block border-[1.5px] border-ink-deep px-3 py-2">Reference {reference}</p>
                  <p className="lede mt-6 max-w-[34rem]">
                    Thank you. A designer will reply to <strong className="break-all">{sentTo}</strong> {site.responseTime}.
                    If it is urgent, write to{" "}
                    <a href={`mailto:${site.email}`} className="underline underline-offset-4">
                      {site.email}
                    </a>{" "}
                    and quote your reference.
                  </p>
                  <button type="button" onClick={resetAll} className="btn mt-8">
                    Send another request
                  </button>
                </div>
              ) : (
                <form ref={formRef} onSubmit={onSubmit} noValidate aria-describedby={serverError ? id("server-error") : undefined}>
                  {status === "error" && (
                    <div
                      id={id("server-error")}
                      role="alert"
                      className="mb-8 flex items-start gap-3 border-[1.5px] border-[#b3261e] bg-[#b3261e]/10 p-4">
                      <X className="mt-0.5 h-5 w-5 shrink-0 text-[#b3261e]" aria-hidden />
                      <div>
                        <p className="font-semibold">We couldn't send your request.</p>
                        <p className="mt-1 text-[0.98rem]">{serverError}</p>
                        <p className="label mt-2 text-stone">Your answers are still here. Nothing was lost.</p>
                      </div>
                    </div>
                  )}

                  <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
                    <div>
                      <label htmlFor={id("name")} className="label">
                        Your name <span className="text-stone">(required)</span>
                      </label>
                      <input
                        id={id("name")}
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={values.name}
                        onChange={e => set("name", e.target.value)}
                        onBlur={() => blur("name")}
                        aria-invalid={!!show("name")}
                        aria-describedby={show("name") ? id("name-err") : undefined}
                        placeholder="Full name"
                        className="field"
                        maxLength={120}
                      />
                      <FieldError id={id("name-err")} message={show("name")} />
                    </div>
                    <div>
                      <label htmlFor={id("email")} className="label">
                        Email <span className="text-stone">(required)</span>
                      </label>
                      <input
                        id={id("email")}
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={e => set("email", e.target.value)}
                        onBlur={() => blur("email")}
                        aria-invalid={!!show("email")}
                        aria-describedby={show("email") ? id("email-err") : undefined}
                        placeholder="you@example.com"
                        className="field"
                        maxLength={320}
                      />
                      <FieldError id={id("email-err")} message={show("email")} />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor={id("phone")} className="label">
                        Phone <span className="text-stone">(optional)</span>
                      </label>
                      <input
                        id={id("phone")}
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={e => set("phone", e.target.value)}
                        onBlur={() => blur("phone")}
                        aria-invalid={!!show("phone")}
                        aria-describedby={show("phone") ? id("phone-err") : undefined}
                        placeholder="+91 …"
                        className="field"
                        maxLength={40}
                      />
                      <FieldError id={id("phone-err")} message={show("phone")} />
                    </div>
                  </div>

                  <div className="mt-9 grid gap-9">
                    <ChipGroup
                      legend="Project type"
                      options={PROJECT_TYPES}
                      value={values.projectType}
                      onChange={v => {
                        set("projectType", v);
                        blur("projectType");
                      }}
                      error={show("projectType")}
                      errorId={id("type-err")}
                    />
                    <ChipGroup
                      legend="Indicative budget"
                      options={BUDGETS}
                      value={values.budget}
                      onChange={v => {
                        set("budget", v);
                        blur("budget");
                      }}
                      error={show("budget")}
                      errorId={id("budget-err")}
                    />
                    <ChipGroup
                      legend="When would you like to start?"
                      options={TIMELINES}
                      value={values.timeline}
                      onChange={v => {
                        set("timeline", v);
                        blur("timeline");
                      }}
                      error={show("timeline")}
                      errorId={id("timeline-err")}
                    />

                    <div>
                      <label htmlFor={id("message")} className="label flex items-baseline justify-between gap-4">
                        <span>
                          About the space <span className="text-stone">(required)</span>
                        </span>
                        <span className={cn("tabular-nums", msgLen > MESSAGE_MAX ? "text-[#b3261e]" : "text-stone")}>
                          {msgLen} / {MESSAGE_MAX}
                        </span>
                      </label>
                      <textarea
                        id={id("message")}
                        name="message"
                        rows={5}
                        value={values.message}
                        onChange={e => set("message", e.target.value)}
                        onBlur={() => blur("message")}
                        aria-invalid={!!show("message")}
                        aria-describedby={show("message") ? id("message-err") : undefined}
                        placeholder="Where is it, how big is it, and how should it feel?"
                        className="field resize-y"
                      />
                      <FieldError id={id("message-err")} message={show("message")} />
                    </div>

                    {palette && (
                      <div className="flex items-start justify-between gap-4 border-[1.5px] border-dashed border-ink-deep bg-signal/25 p-4">
                        <div>
                          <p className="label font-bold">Palette attached from the 3D room</p>
                          <p className="mt-1 text-[0.98rem]">{palette}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPalette("")}
                          aria-label="Remove attached palette"
                          className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-ink-deep hover:bg-ink-deep hover:text-concrete">
                          <X className="h-4 w-4" aria-hidden />
                        </button>
                      </div>
                    )}

                    {/* Honeypot: invisible to people, irresistible to bots */}
                    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                      <label htmlFor={id("website")}>Website</label>
                      <input
                        id={id("website")}
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={values.website}
                        onChange={e => set("website", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mt-10 flex flex-col-reverse items-stretch justify-between gap-5 sm:flex-row sm:items-center">
                    <p className="label max-w-[18rem] text-stone">
                      We only use your details to reply to this request.
                    </p>
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      aria-busy={status === "loading"}
                      className="btn btn-ink w-full sm:w-auto sm:min-w-[15rem]">
                      {status === "loading" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending…
                        </>
                      ) : (
                        <>
                          Send request <ArrowRight className="h-4 w-4" aria-hidden />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
