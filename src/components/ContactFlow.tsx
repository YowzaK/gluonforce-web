"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { brief } from "@/lib/content";
import { EASE } from "@/lib/motion";

type Reply = (typeof brief.reply)[number]["id"];
type Answers = {
  need: string;
  detail: string[];
  when: string;
  name: string;
  company: string;
  reply: Reply | "";
  email: string;
};

const EMPTY: Answers = { need: "", detail: [], when: "", name: "", company: "", reply: "", email: "" };
const STEPS = 5; // need, detail, when, about you, reply
const ADVANCE = 380; // ms to let a single-choice pick land before moving on

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 48, filter: "blur(6px)" }),
  show: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: EASE } },
  exit: (dir: number) => ({ opacity: 0, x: dir * -48, filter: "blur(6px)", transition: { duration: 0.25 } }),
};

// lower-case a leading capital mid-sentence, but leave acronyms like "ML" alone
const lc = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

function message(a: Answers) {
  const who = a.name ? `I’m ${a.name}${a.company ? ` from ${a.company}` : ""}. ` : "";
  const what =
    a.need === "Not sure yet"
      ? `I’m not sure yet what we need, but our biggest issue is ${lc(a.detail[0] ?? "")}.`
      : `I’m interested in ${lc(a.need)}${a.detail.length ? ` (${a.detail.map(lc).join(", ")})` : ""}.`;
  return `Hi Gluon Force, ${who}${what} Timeline: ${lc(a.when)}.`;
}

// The contact panel: a short run of tappable questions that builds a brief,
// then asks how we should reply. Visual only for now: nothing is sent.
export default function ContactFlow() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [a, setA] = useState<Answers>(EMPTY);
  const moving = useRef(false); // ignore extra taps while a pick is landing
  const done = step === STEPS;
  const detail = brief.detail[a.need];

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
  };
  const pick = (patch: Partial<Answers>) => {
    if (moving.current) return;
    moving.current = true;
    setA((prev) => ({ ...prev, ...patch }));
    setTimeout(() => {
      moving.current = false;
      go(step + 1);
    }, ADVANCE);
  };
  const toggle = (opt: string) =>
    setA((prev) => ({
      ...prev,
      detail: prev.detail.includes(opt) ? prev.detail.filter((d) => d !== opt) : [...prev.detail, opt],
    }));
  const restart = () => {
    setA(EMPTY);
    go(0);
  };

  const options = (list: readonly string[], chosen: (o: string) => boolean, onPick: (o: string) => void) => (
    <div className="cf-options">
      {list.map((o, i) => (
        <motion.button
          key={o}
          type="button"
          className="cf-option"
          aria-pressed={chosen(o)}
          onClick={() => onPick(o)}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.08 + i * 0.05, duration: 0.4, ease: EASE } }}
          whileTap={{ scale: 0.97 }}
        >
          <span className="cf-key">{String(i + 1).padStart(2, "0")}</span>
          {o}
          <span className="cf-tick" aria-hidden="true" />
        </motion.button>
      ))}
    </div>
  );

  const screens = [
    // 0: what they need
    <>
      <h3 className="cf-q">{brief.need.question}</h3>
      {options(
        brief.need.options,
        (o) => a.need === o,
        (o) => pick({ need: o, detail: o === a.need ? a.detail : [] }),
      )}
    </>,
    // 1: follow-up based on the first answer
    detail && (
      <>
        <h3 className="cf-q">{detail.question}</h3>
        {detail.multi && <p className="cf-hint">Pick as many as you like.</p>}
        {options(
          detail.options,
          (o) => a.detail.includes(o),
          (o) => (detail.multi ? toggle(o) : pick({ detail: [o] })),
        )}
        {detail.multi && (
          <div className="cf-actions">
            <button type="button" className="btn btn--primary" disabled={!a.detail.length} onClick={() => go(2)}>
              Continue
            </button>
          </div>
        )}
      </>
    ),
    // 2: timeline
    <>
      <h3 className="cf-q">{brief.when.question}</h3>
      {options(
        brief.when.options,
        (o) => a.when === o,
        (o) => pick({ when: o }),
      )}
    </>,
    // 3: about them
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (a.name.trim()) go(4);
      }}
    >
      <h3 className="cf-q">Nice. Who are we talking to?</h3>
      <div className="cf-fields">
        <label className="cf-field">
          <span>Your name</span>
          <input
            autoFocus
            value={a.name}
            onChange={(e) => setA({ ...a, name: e.target.value })}
            placeholder="Jane Smith"
            autoComplete="name"
          />
        </label>
        <label className="cf-field">
          <span>
            Company <em>optional</em>
          </span>
          <input
            value={a.company}
            onChange={(e) => setA({ ...a, company: e.target.value })}
            placeholder="Acme Ltd"
            autoComplete="organization"
          />
        </label>
      </div>
      <div className="cf-actions">
        <button type="submit" className="btn btn--primary" disabled={!a.name.trim()}>
          Continue
        </button>
      </div>
    </form>,
    // 4: preview and how to reply
    <form
      onSubmit={(e) => {
        e.preventDefault();
        go(STEPS);
      }}
    >
      <h3 className="cf-q">Here’s your brief. How should we reply?</h3>
      <div className="cf-preview">
        <span className="cf-preview-label">Your message</span>
        <p>{message(a)}</p>
      </div>
      <div className="cf-replies">
        {brief.reply.map((r) => (
          <button
            key={r.id}
            type="button"
            className="cf-reply"
            aria-pressed={a.reply === r.id}
            onClick={() => setA({ ...a, reply: r.id })}
          >
            <strong>{r.label}</strong>
            <span>{r.hint}</span>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {a.reply === "email" && (
          <motion.label
            className="cf-field cf-email"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <span>Your email</span>
            <input
              type="email"
              required
              autoFocus
              value={a.email}
              onChange={(e) => setA({ ...a, email: e.target.value })}
              placeholder="jane@acme.com"
              autoComplete="email"
            />
          </motion.label>
        )}
      </AnimatePresence>
      <div className="cf-actions">
        <button type="submit" className="btn btn--primary" disabled={!a.reply}>
          {a.reply === "whatsapp" ? "Send on WhatsApp" : a.reply === "call" ? "Choose a time" : "Send brief"}
        </button>
      </div>
    </form>,
  ];

  const thanks = {
    whatsapp: "Your brief is on its way to our WhatsApp. We’ll pick it up from there.",
    email: `We’ll reply to ${a.email || "your inbox"} shortly.`,
    call: "Next, pick a 30-minute slot that suits you.",
    "": "",
  }[a.reply];

  return (
    <div className="cf">
      <div className="cf-top">
        <button
          type="button"
          className="cf-back"
          onClick={() => go(step - 1)}
          disabled={step === 0 || done}
          aria-label="Previous question"
        >
          ← Back
        </button>
        <div className="cf-progress" aria-hidden="true">
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} data-on={i < step || done || undefined} data-now={i === step || undefined} />
          ))}
        </div>
        <span className="cf-count" aria-live="polite">
          {done ? "Done" : `${step + 1} / ${STEPS}`}
        </span>
      </div>

      <div className="cf-stage">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={step} custom={dir} variants={slide} initial="enter" animate="show" exit="exit">
            {done ? (
              <div className="cf-done">
                <motion.svg
                  className="cf-check"
                  viewBox="0 0 52 52"
                  aria-hidden="true"
                  initial="a"
                  animate="b"
                >
                  <motion.circle
                    cx="26"
                    cy="26"
                    r="24"
                    variants={{ a: { pathLength: 0 }, b: { pathLength: 1, transition: { duration: 0.6, ease: EASE } } }}
                  />
                  <motion.path
                    d="M15 27 l7 7 l15 -16"
                    variants={{
                      a: { pathLength: 0 },
                      b: { pathLength: 1, transition: { delay: 0.45, duration: 0.4, ease: EASE } },
                    }}
                  />
                </motion.svg>
                <h3 className="cf-q">Thanks, {a.name.split(" ")[0]}.</h3>
                <p className="cf-hint">{thanks}</p>
                <button type="button" className="btn" onClick={restart}>
                  Start again
                </button>
              </div>
            ) : (
              screens[step]
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
