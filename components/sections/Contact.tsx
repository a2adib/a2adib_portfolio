"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Radio,
  Send,
  Sparkles,
} from "lucide-react";
import Footer from "@/components/Footer";
import { contact, personal } from "@/lib/data";
import { useGame } from "@/components/game/GameContext";

interface BountyOption {
  id: string;
  title: string;
  tag: string;
  stack: string[];
  timeline: string;
  minWeeks: number;
  maxWeeks: number;
  accent: string;
}

const BOUNTY_OPTIONS: BountyOption[] = [
  {
    id: "fullstack",
    title: "Full-Stack Web App",
    tag: "PRIMARY OBJECTIVE",
    stack: ["Next.js", "TypeScript", "Tailwind", "PostgreSQL"],
    timeline: "4–6 Weeks",
    minWeeks: 4,
    maxWeeks: 6,
    accent: "border-vice-pink/50",
  },
  {
    id: "backend",
    title: "Backend Architecture",
    tag: "SYSTEM SCALE",
    stack: ["FastAPI", "Go", "Redis", "Docker"],
    timeline: "3–5 Weeks",
    minWeeks: 3,
    maxWeeks: 5,
    accent: "border-vice-cyan/50",
  },
  {
    id: "api-perf",
    title: "API & DB Optimization",
    tag: "CORE OBJECTIVE",
    stack: ["Async Python", "SQL Tuning", "Alembic", "Supabase"],
    timeline: "2–4 Weeks",
    minWeeks: 2,
    maxWeeks: 4,
    accent: "border-vice-gold/50",
  },
  {
    id: "fulltime",
    title: "Hire Full-Time Engineer",
    tag: "LONG-TERM CONTRACT",
    stack: ["Full-Stack", "Backend", "System Design", "Product"],
    timeline: "Ongoing / Immediate",
    minWeeks: 0,
    maxWeeks: 0,
    accent: "border-vice-green/50",
  },
];

const FLAMINGO_QUIPS = [
  "Click me for a Vice City secret...",
  "Zero-downtime deploys > 5-star police chases.",
  "Psst! Type HESOYAM anywhere for +$250K Respect.",
  "Try typing VICE or AEZAKMI on your keyboard!",
];

const commsChannels = [
  { label: "DIRECT LINE", value: personal.phone, href: personal.phoneHref, icon: Phone },
  { label: "GITHUB", value: `${personal.githubHandle} ↗`, href: personal.github, icon: Radio },
  { label: "LINKEDIN", value: `${personal.linkedinHandle} ↗`, href: personal.linkedin, icon: Radio },
  { label: "BASE HQ", value: personal.location, href: null, icon: MapPin },
];

export default function Contact() {
  const [selectedBounties, setSelectedBounties] = useState<string[]>(["fullstack"]);
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("Mission Brief — Full-Stack Web App");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);
  const [flamingoClicks, setFlamingoClicks] = useState(0);
  const { viewMode, triggerMission, playClick, playBountyToggle } = useGame();

  const activeBounties = useMemo(
    () => BOUNTY_OPTIONS.filter((b) => selectedBounties.includes(b.id)),
    [selectedBounties]
  );

  const estimatedScope = useMemo(() => {
    if (activeBounties.length === 0) return "Select objectives on the left";
    if (activeBounties.some((b) => b.id === "fulltime")) {
      return "Full-Time Role / Immediate Start";
    }
    const min = activeBounties.reduce((acc, b) => acc + b.minWeeks, 0);
    const max = activeBounties.reduce((acc, b) => acc + b.maxWeeks, 0);
    return `${min}–${max} Weeks Estimated`;
  }, [activeBounties]);

  const toggleBounty = (option: BountyOption) => {
    setSelectedBounties((prev) => {
      const exists = prev.includes(option.id);
      const next = exists ? prev.filter((id) => id !== option.id) : [...prev, option.id];
      playBountyToggle(!exists);
      const nextTitles = BOUNTY_OPTIONS.filter((b) => next.includes(b.id)).map((b) => b.title);
      setSubject(
        nextTitles.length > 0
          ? `Mission Brief — ${nextTitles.join(" + ")}`
          : "Mission Brief — Software Engineering"
      );
      return next;
    });
  };

  const handleFlamingoClick = () => {
    playClick();
    const nextCount = flamingoClicks + 1;
    setFlamingoClicks(nextCount);
    if (nextCount === 3) {
      triggerMission(
        "flamingo-secret",
        "EASTER EGG FOUND",
        "Cheat code unlocked: type HESOYAM, AEZAKMI, or VICE",
        "+200 RESPECT",
        "pink"
      );
    }
  };

  const handleCopyEmail = async () => {
    playClick();
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      triggerMission(
        "comms-locked",
        "CONTACT ACQUIRED",
        `Copied ${personal.email} to clipboard`,
        "+250 RESPECT",
        "gold"
      );
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setStatus("sending");
    setFeedback("");

    const selectedSummary =
      activeBounties.length > 0
        ? `[Selected Objectives: ${activeBounties.map((b) => b.title).join(", ")} | Scope: ${estimatedScope}]\n\n`
        : "";

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: senderEmail,
          subject,
          message: `${selectedSummary}${message}`,
          website,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(data.error || "Could not send message. Try the Email App button below.");
        return;
      }

      setStatus("sent");
      setFeedback(`Contract dispatched to ${personal.email}. I'll get back to you soon.`);
      setName("");
      setSenderEmail("");
      setMessage("");
      triggerMission(
        "transmit-comms",
        "CONTRACT DISPATCHED",
        `Mission brief delivered to ${personal.email}`,
        "+300 RESPECT",
        "gold"
      );
    } catch {
      setStatus("error");
      setFeedback("Network error while sending. You can also use the Email App button below.");
    }
  };

  const mailtoHref = `mailto:${personal.email}?subject=${encodeURIComponent(
    subject || "Mission Brief — Software Engineering"
  )}&body=${encodeURIComponent(
    message ||
      `${contact.draftPrefix}interested in: ${activeBounties.map((b) => b.title).join(", ") || "software engineering"}.`
  )}`;

  return (
    <section id="contact" className="relative py-12 sm:py-14">
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-vice-cyan">
          MISSION 05 // CONTRACT TERMINAL
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-[clamp(44px,6.5vw,82px)] uppercase leading-[0.92] tracking-[0.03em] text-white">
              BUILD YOUR <span className="text-vice-gradient">CONTRACT</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-vice-muted sm:text-base">
              Pick the mission objectives you need on the left, review your live briefing slip, and
              dispatch directly to my inbox.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="clip-cut-sm inline-flex items-center gap-2 self-start border border-white/15 bg-vice-panel px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-vice-gold transition hover:border-vice-gold"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-vice-green" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "EMAIL COPIED" : personal.email}</span>
          </button>
        </div>

        {/* Split Interactive Contract Order Menu + Live Mission Briefing Form */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left: Clickable Bounty / Service Cards */}
          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-vice-muted">
                <span>01 / CHOOSE MISSION OBJECTIVES</span>
                <span className="text-vice-gold">{selectedBounties.length} SELECTED</span>
              </div>

              {BOUNTY_OPTIONS.map((option) => {
                const selected = selectedBounties.includes(option.id);
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    whileHover={viewMode === "arcade" ? { x: 4 } : undefined}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => toggleBounty(option)}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-vice-gold bg-vice-gold/10 shadow-neon-gold"
                        : `${option.accent} bg-vice-panel/85 hover:bg-vice-elevated/80`
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                            selected
                              ? "border-vice-gold bg-vice-gold text-vice-bg"
                              : "border-white/25 bg-vice-bg"
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                        <div>
                          <h3 className="font-display text-2xl tracking-[0.04em] text-white">
                            {option.title}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {option.stack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded bg-black/45 px-2 py-0.5 font-mono text-[10px] text-vice-cyan"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block rounded px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] ${
                            selected
                              ? "bg-vice-gold/20 text-vice-gold"
                              : "bg-white/5 text-vice-muted"
                          }`}
                        >
                          {option.tag}
                        </span>
                        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-vice-dim">
                          EST. {option.timeline}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Playful Neon Flamingo Easter Egg (Bao To inspired) */}
            {viewMode === "arcade" && (
              <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-vice-pink/25 bg-vice-panel/70 px-4 py-3">
                <div className="flex items-center gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ rotate: [-6, 6, -4, 0] }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleFlamingoClick}
                    aria-label="Vice City Flamingo Easter Egg"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-vice-pink/50 bg-vice-pink/15 text-xl shadow-neon-pink transition hover:bg-vice-pink/25"
                  >
                    🦩
                  </motion.button>
                  <div>
                    <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-vice-pink">
                      <Sparkles className="h-3 w-3" />
                      VICE CITY MASCOT // CLICKS: {flamingoClicks}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-vice-text">
                      {FLAMINGO_QUIPS[flamingoClicks % FLAMINGO_QUIPS.length]}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Mission Briefing Slip + Working Form */}
          <form
            onSubmit={handleSubmit}
            className="clip-cut border border-vice-pink/40 bg-vice-panel p-6 shadow-neon-pink sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-xs">
              <span className="font-bold uppercase tracking-[0.16em] text-vice-cyan">
                MISSION BRIEFING // CONTRACT SUMMARY
              </span>
              <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-vice-gold">
                {estimatedScope}
              </span>
            </div>

            {/* Selected Objectives Pill Strip */}
            {activeBounties.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-1.5 rounded-lg border border-vice-gold/25 bg-vice-gold/5 p-3">
                {activeBounties.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1 rounded bg-vice-gold/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-vice-gold"
                  >
                    <Check className="h-3 w-3" />
                    {b.title}
                  </span>
                ))}
              </div>
            )}

            {/* Hidden honeypot for spam protection */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-vice-muted"
                >
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full border border-white/10 bg-vice-bg/90 px-4 py-3 text-sm text-white outline-none transition placeholder:text-vice-dim focus:border-vice-cyan"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-vice-muted"
                >
                  Your Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full border border-white/10 bg-vice-bg/90 px-4 py-3 text-sm text-white outline-none transition placeholder:text-vice-dim focus:border-vice-cyan"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="contact-subject"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-vice-muted"
              >
                Contract Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Project inquiry / Hiring / Collaboration"
                className="w-full border border-white/10 bg-vice-bg/90 px-4 py-3 text-sm text-white outline-none transition placeholder:text-vice-dim focus:border-vice-cyan"
              />
            </div>

            <div className="mt-4">
              <label
                htmlFor="mission-brief"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-vice-muted"
              >
                Mission Intel / Specifications *
              </label>
              <textarea
                id="mission-brief"
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about the role, project, timeline, or system you're building..."
                className="w-full resize-none border border-white/10 bg-vice-bg/90 p-4 font-sans text-sm text-white outline-none transition placeholder:text-vice-dim focus:border-vice-cyan"
              />
            </div>

            {/* Delivery Status Banner */}
            {status === "sent" && (
              <div className="mt-4 flex items-center gap-2.5 border border-vice-green/40 bg-vice-green/10 px-4 py-3 font-mono text-xs text-vice-green">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            {status === "error" && (
              <div className="mt-4 flex items-center gap-2.5 border border-vice-red/40 bg-vice-red/10 px-4 py-3 font-mono text-xs text-vice-red">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={status === "sending"}
                className="clip-cut-sm inline-flex flex-1 items-center justify-center gap-2 bg-vice-sunset px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-vice-bg shadow-neon-pink transition hover:brightness-110 disabled:opacity-60"
              >
                {status === "sending" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{status === "sending" ? "DISPATCHING..." : "DISPATCH CONTRACT →"}</span>
              </button>

              <a
                href={personal.cvUrl}
                download="CV_of_Abdullah_Al_Adib.pdf"
                onClick={() =>
                  triggerMission(
                    "cv-downloaded",
                    "DOSSIER DOWNLOADED",
                    "CV_of_Abdullah_Al_Adib.pdf saved",
                    "+150 XP",
                    "cyan"
                  )
                }
                className="clip-cut-sm inline-flex items-center gap-2 border border-vice-cyan/50 bg-vice-cyan/10 px-4 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-vice-cyan transition hover:bg-vice-cyan hover:text-vice-bg"
              >
                <Download className="h-4 w-4" />
                <span>CV</span>
              </a>

              <a
                href={mailtoHref}
                onClick={() => playClick()}
                className="inline-flex items-center gap-2 border border-white/15 bg-white/5 px-4 py-3.5 font-mono text-xs uppercase tracking-[0.14em] text-vice-muted transition hover:border-vice-gold hover:text-vice-gold"
              >
                <Mail className="h-4 w-4" />
                <span>EMAIL APP</span>
              </a>
            </div>
          </form>
        </div>

        {/* Direct Channel Grid */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {commsChannels.map((detail) => {
            const Icon = detail.icon;
            return (
              <div
                key={detail.label}
                className="border border-white/10 bg-vice-panel/70 p-4 font-mono text-xs"
              >
                <p className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-vice-dim">
                  <Icon className="h-3.5 w-3.5 text-vice-pink" />
                  {detail.label}
                </p>
                {detail.href ? (
                  <a
                    href={detail.href}
                    {...(detail.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="text-vice-text transition hover:text-vice-cyan"
                  >
                    {detail.value}
                  </a>
                ) : (
                  <span className="text-vice-text">{detail.value}</span>
                )}
              </div>
            );
          })}
        </div>

        <Footer />
      </div>
    </section>
  );
}
