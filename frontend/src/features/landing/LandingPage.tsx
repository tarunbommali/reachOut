import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  FileText,
  Globe,
  History,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { BrandMark } from "../../shared/ui/BrandMark";
import { Navbar } from "./Navbar";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Train on your business",
    description:
      "Upload your brochures, FAQs, or website pages. Your AI agent learns your services and pricing in minutes.",
    icon: FileText,
  },
  {
    step: "02",
    title: "Connect your tools",
    description:
      "Link your team calendar, customer list, and alerts so your agent can check open times and save notes.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Go live on Chat & Voice",
    description:
      "Start with website chat right away, then switch on phone lines for incoming and outgoing calls.",
    icon: PhoneCall,
  },
];

const CAPABILITIES = [
  {
    title: "Answers from your own docs",
    description:
      "Every reply is grounded in your uploaded guides and FAQs, so your agent never guesses or invents prices.",
    icon: BookOpen,
  },
  {
    title: "Takes real actions",
    description:
      "Checks live calendar openings, books demos on the spot, and updates customer records automatically.",
    icon: CalendarCheck,
  },
  {
    title: "Natural multi-language voice",
    description:
      "Speaks clearly and warmly in English, Hindi, Telugu, and more—ready for both incoming and outgoing calls.",
    icon: Globe,
  },
  {
    title: "Team roles & permissions",
    description:
      "Add your team as Owner, Manager, or Staff so billing, settings, and daily follow-ups stay neatly separated.",
    icon: Users,
  },
  {
    title: "Simple wallet & spending caps",
    description:
      "Use prepaid credits with clear usage limits and alerts, so your monthly bill is always predictable.",
    icon: Wallet,
  },
  {
    title: "Full activity history",
    description:
      "See every call, chat message, booked meeting, and team update in one searchable timeline.",
    icon: History,
  },
];

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: "$49",
    period: "/ month",
    description: "For small teams launching their first AI chat and phone assistant.",
    credits: "1,000 chat replies + 300 voice mins",
    features: [
      "1 AI agent for chat & voice",
      "Up to 25 business documents",
      "2 team members included",
      "Calendar booking & lead notes",
    ],
    cta: "Start with Starter",
    highlighted: false,
  },
  {
    id: "growth",
    name: "Growth",
    price: "$149",
    period: "/ month",
    description: "For busy sales and support teams handling daily calls and demos.",
    credits: "5,000 chat replies + 1,500 voice mins",
    features: [
      "5 AI agents across chat & voice",
      "Unlimited business documents",
      "10 team members with role controls",
      "Multi-language calling & priority voice",
    ],
    cta: "Start with Growth",
    highlighted: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For larger organizations needing high call volume and custom limits.",
    credits: "Custom monthly credits & volume rates",
    features: [
      "Unlimited AI agents & team seats",
      "Dedicated phone numbers & routing",
      "Custom spending caps & approval rules",
      "Dedicated onboarding & priority support",
    ],
    cta: "Choose Enterprise",
    highlighted: false,
  },
];

export function LandingPage() {
  const [channel, setChannel] = useState<"chat" | "voice">("chat");

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] font-[family-name:var(--font-ui)] text-[var(--color-ink)] selection:bg-[var(--color-accent)] selection:text-[var(--color-accent-contrast)]">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[var(--color-border)] pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-[var(--color-accent)]/12 blur-[120px]"
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-ink-muted)] shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Chat & Voice AI built for real business workflows
              </div>

              <h1 className="font-[family-name:var(--font-heading)] text-4xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-5xl lg:text-6xl">
                AI Agents that answer, act, and close—across chat and voice.
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--color-ink-muted)] sm:text-lg">
                Give customers instant, accurate answers from your own documents, book
                meetings straight onto your calendar, and handle incoming or outgoing
                phone calls without missing a lead.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <Link
                  to="/signup"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-6 py-3 font-[family-name:var(--font-ui-control)] text-sm font-semibold text-[var(--color-accent-contrast)] shadow-sm transition-all duration-150 hover:bg-[var(--color-accent-hover)] active:scale-[0.98] sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                >
                  Create your account
                  <ArrowRight size={16} />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] px-6 py-3 font-[family-name:var(--font-ui-control)] text-sm font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-surface)] sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                >
                  See how it works
                </a>
              </div>
            </div>

            {/* Interactive Product Preview Card */}
            <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-2 shadow-xl shadow-black/5 sm:p-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                    Live Agent Preview · Priya (Sales Assistant)
                  </span>
                </div>

                <div
                  className="inline-flex rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
                  role="tablist"
                  aria-label="Channel preview"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={channel === "chat"}
                    onClick={() => setChannel("chat")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      channel === "chat"
                        ? "bg-[var(--color-surface-raised)] text-[var(--color-ink)] shadow-xs"
                        : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    <MessageSquare size={13} />
                    Chat
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={channel === "voice"}
                    onClick={() => setChannel("voice")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      channel === "voice"
                        ? "bg-[var(--color-accent)] text-[var(--color-accent-contrast)]"
                        : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    <PhoneCall size={13} />
                    Voice Call
                  </button>
                </div>
              </div>

              <div className="grid gap-4 p-4 lg:grid-cols-12 lg:p-6">
                {/* Left side: Conversation / Call */}
                <div className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:col-span-7 sm:p-5">
                  {channel === "voice" && (
                    <div className="mb-4 flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-3.5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                          <PhoneCall size={14} />
                        </span>
                        <div>
                          <p className="text-xs font-medium text-[var(--color-ink)]">
                            Inbound Call · +91 98201 •••• 42
                          </p>
                          <p className="text-[11px] text-[var(--color-ink-muted)]">
                            Speaking in English · 00:38
                          </p>
                        </div>
                      </div>
                      <div className="flex h-5 items-center gap-1" aria-hidden="true">
                        {[0, 1, 2, 3, 4, 5].map((bar) => (
                          <span
                            key={bar}
                            className="animate-voice-wave h-4 w-1 rounded-full bg-[var(--color-accent)]"
                            style={{ animationDelay: `${bar * 120}ms` }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-4 py-2.5 text-sm text-[var(--color-ink)]">
                        Hi! Do you have a plan for a 10-person team, and can we book a
                        quick demo tomorrow afternoon?
                      </div>
                    </div>

                    <div className="flex justify-start">
                      <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[var(--color-accent)]/25 bg-[var(--color-accent-soft)] px-4 py-3 text-sm text-[var(--color-ink)]">
                        <p className="leading-relaxed">
                          Yes! Our <strong className="font-semibold">Growth plan</strong>{" "}
                          includes up to 10 team members and 1,500 voice minutes at{" "}
                          <strong className="font-semibold">$149/month</strong>.
                        </p>
                        <p className="mt-2 leading-relaxed">
                          I checked our team calendar and reserved{" "}
                          <strong className="font-semibold text-[var(--color-link)]">
                            tomorrow at 4:00 PM
                          </strong>{" "}
                          for your demo. I have sent the invite to your email!
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-ink-muted)]">
                    <span>Answered in 0.8s</span>
                    <span>Saved to customer timeline</span>
                  </div>
                </div>

                {/* Right side: Step-by-step action flow */}
                <div className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:col-span-5 sm:p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                      What the agent just did
                    </p>
                    <ol className="mt-4 space-y-3">
                      <li className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-3 transition-colors hover:border-[var(--color-border-strong)]">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                          <BookOpen size={14} />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-[var(--color-ink)]">
                            1. Checked your pricing guide
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                            Found Growth plan details ($149/mo, 10 seats)
                          </p>
                        </div>
                      </li>

                      <li className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-3 transition-colors hover:border-[var(--color-border-strong)]">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--tone-warning-bg)] text-[var(--tone-warning-fg)]">
                          <Clock size={14} />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-[var(--color-ink)]">
                            2. Checked open calendar slots
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                            Found 4:00 PM – 4:30 PM available tomorrow
                          </p>
                        </div>
                      </li>

                      <li className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--tone-success-bg)] p-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--color-surface-raised)] text-[var(--tone-success-fg)]">
                          <CalendarCheck size={14} />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-[var(--tone-success-fg)]">
                            3. Confirmed demo booking
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--tone-success-fg)]/90">
                            Booked for 4:00 PM · Calendar invite sent
                          </p>
                        </div>
                      </li>
                    </ol>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                    <Sparkles size={13} className="text-[var(--color-rule)]" />
                    <span>Zero manual follow-up needed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-b border-[var(--color-border)] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                How it works
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Ready for customers in three simple steps
              </h2>
              <p className="mt-3 text-base text-[var(--color-ink-muted)]">
                No complicated setup. Start with your own business documents and go live
                whenever you are ready.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                        <Icon size={18} />
                      </span>
                      <span className="text-xs font-semibold tracking-wider text-[var(--color-ink-muted)]">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--color-ink)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section
          id="features"
          className="border-b border-[var(--color-border)] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                Capabilities
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Everything your team needs to run AI chat and calling safely
              </h2>
              <p className="mt-3 text-base text-[var(--color-ink-muted)]">
                Built so business owners stay in full control of what the AI says, what
                it books, and how much it spends.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-6 transition-all duration-200 hover:border-[var(--color-border-strong)]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-accent)]">
                      <Icon size={18} />
                    </div>
                    <h3 className="mt-4 font-[family-name:var(--font-heading)] text-base font-semibold text-[var(--color-ink)]">
                      {cap.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      {cap.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="border-b border-[var(--color-border)] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                Pricing
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Simple plans that grow with your team
              </h2>
              <p className="mt-3 text-base text-[var(--color-ink-muted)]">
                Every workspace starts with a free trial wallet so you can test chat and
                voice before upgrading.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-2xl border p-6 transition-all duration-200 sm:p-7 ${
                    plan.highlighted
                      ? "border-[var(--color-accent)] bg-[var(--color-surface-raised)] shadow-lg shadow-[var(--color-accent)]/10"
                      : "border-[var(--color-border)] bg-[var(--color-surface-raised)] hover:border-[var(--color-border-strong)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--color-ink)]">
                        {plan.name}
                      </h3>
                      {plan.highlighted && (
                        <span className="rounded-full bg-[var(--color-accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-accent)]">
                          Most popular
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-sm text-[var(--color-ink-muted)]">
                          {plan.period}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                      {plan.description}
                    </p>

                    <div className="mt-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-ink)]">
                      {plan.credits}
                    </div>

                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-sm text-[var(--color-ink-muted)]"
                        >
                          <Check
                            size={16}
                            className="mt-0.5 shrink-0 text-[var(--color-accent)]"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={`/signup?plan=${plan.id}`}
                    className={`mt-8 inline-flex w-full items-center justify-center rounded-full px-5 py-2.5 font-[family-name:var(--font-ui-control)] text-sm font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] ${
                      plan.highlighted
                        ? "bg-[var(--color-accent)] text-[var(--color-accent-contrast)] hover:bg-[var(--color-accent-hover)]"
                        : "border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)]"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section id="security" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <ShieldCheck size={22} />
                </span>
                <div>
                  <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--color-ink)]">
                    Private, isolated workspaces built for teams
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-[var(--color-ink-muted)]">
                    Your business data stays strictly inside your own workspace. Every
                    sign-in is encrypted, team access is controlled by role, and every
                    action is recorded in your activity history.
                  </p>
                </div>
              </div>
              <Link
                to="/signup"
                className="shrink-0 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5 py-2.5 font-[family-name:var(--font-ui-control)] text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              >
                Create workspace
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--color-border)] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <BrandMark className="h-7 w-auto" />
            <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
              AI chat & voice agents for modern businesses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[var(--color-ink-muted)]">
            <a href="#features" className="hover:text-[var(--color-ink)]">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[var(--color-ink)]">
              How it works
            </a>
            <a href="#pricing" className="hover:text-[var(--color-ink)]">
              Pricing
            </a>
            <Link to="/login" className="hover:text-[var(--color-ink)]">
              Log in
            </Link>
            <Link to="/signup" className="hover:text-[var(--color-ink)]">
              Start free
            </Link>
          </div>

          <p className="text-xs text-[var(--color-ink-muted)]">
            © {new Date().getFullYear()} reachOut. Encrypted & role-protected.
          </p>
        </div>
      </footer>
    </div>
  );
}
