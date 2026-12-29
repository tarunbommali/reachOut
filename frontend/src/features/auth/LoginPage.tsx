import { Invitation } from "../team/TeamPage";
import type { Offer } from "@reachout/contracts";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  AlertCircle,
  BookOpen,
  CalendarCheck,
  Eye,
  EyeOff,
  Loader2,
  PhoneCall,
} from "lucide-react";
import { LoginInput, type AuthUser } from "@reachout/contracts";
import { api } from "../../shared/api/client";
import { AuthLayout } from "./AuthLayout";

export function LoginPage({
  initialNotice,
  onAuthenticated,
}: {
  initialNotice?: string;
  onAuthenticated: (user: AuthUser) => void;
}) {
  const [businessId, setBusinessId] = useState("");
  const [businesses, setBusinesses] = useState<{id: string; name: string}[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const [offer, setOffer] = useState<Offer>();
  const [choices, setChoices] = useState<Offer[]>([]);
  function showOffers(rows: Offer[]) {
    setChoices(rows);
    setOffer(rows.length === 1 ? rows[0] : undefined);
  }
  const review = useMutation({
    mutationFn: api.reviewInvite,
    onSuccess: showOffers,
    onError: (error) => setFormError(error.message),
  });
  const [notice, setNotice] = useState(initialNotice);
  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: (res) => onAuthenticated(res.user),
    onError: async (err, input) => {
      if (err.message === "No active workspace membership found.") {
        try {
          showOffers(await api.reviewInvite(input));
          return;
        } catch {
          /* Keep the sign-in error. */
        }
      }
      setFormError(err.message);
    },
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    const parsed = LoginInput.safeParse({ email, password, businessId: businessId || undefined });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setFormError("Please check the highlighted fields.");
      return;
    }

    setFieldErrors({});
    loginMutation.mutate(parsed.data);
  }

  if (offer)
    return (
      <Invitation
        offer={offer}
        token={{ email, password }}
        exit={(message) => {
          setChoices([]);
          setOffer(undefined);
          setNotice(message);
          setPassword("");
        }}
      />
    );
  if (choices.length)
    return (
      <main className="ui-signin">
        <h1>Choose an invitation</h1>
        {choices.map((i) => (
          <button className="ui-button" key={i.id} onClick={() => setOffer(i)}>
            {i.business} · {i.role} · {i.issuer}
          </button>
        ))}
        <button
          onClick={() => {
            setChoices([]);
            setPassword("");
          }}
        >
          Back to sign in
        </button>
      </main>
    );
  const rightPanel = (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-6 shadow-lg shadow-black/5">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-medium text-[var(--color-ink)]">
              Active AI Agent · Sales Desk
            </span>
          </div>
          <div className="flex h-4 items-center gap-0.5" aria-hidden="true">
            {[0, 1, 2, 3].map((bar) => (
              <span
                key={bar}
                className="animate-voice-wave h-3.5 w-0.5 rounded-full bg-[var(--color-accent)]"
                style={{ animationDelay: `${bar * 140}ms` }}
              />
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">
              Latest outcome
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--color-ink)]">
              Lead qualified · Booked 4:00 PM demo
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-2 py-0.5 text-[var(--color-ink-muted)]">
                <BookOpen size={12} className="text-[var(--color-accent)]" />
                Pricing Guide
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--tone-success-bg)] px-2 py-0.5 text-[var(--tone-success-fg)]">
                <CalendarCheck size={12} />
                Invite sent
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs text-[var(--color-ink-muted)]">
            <span className="inline-flex items-center gap-2 text-[var(--color-ink)]">
              <PhoneCall size={13} className="text-[var(--color-accent)]" />
              Inbound & outbound calling ready
            </span>
            <span>24/7</span>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[var(--color-ink-muted)]">
        Sign in to view your live calls, chat conversations, and team schedule.
      </p>
    </div>
  );

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to open your reachOut workspace."
      rightPanel={rightPanel}
    >
      {notice && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--tone-warning-bg)] px-4 py-3 text-sm text-[var(--tone-warning-fg)]"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[var(--tone-danger-border)] bg-[var(--tone-danger-bg)] px-4 py-3 text-sm text-[var(--tone-danger-fg)]"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-[var(--color-ink)]"
          >
            Work email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "login-email-error" : undefined
            }
            onChange={(e) => {
              setBusinesses([]); setBusinessId("");
            setEmail(e.target.value);
              setFieldErrors((prev) => ({ ...prev, email: "" }));
              setFormError("");
            }}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-border-input)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-muted)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
            required
          />
          {fieldErrors.email && (
            <p
              id="login-email-error"
              className="mt-1.5 text-xs text-[var(--tone-danger-fg)]"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[var(--color-ink)]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowForgotHelp((prev) => !prev)}
              className="text-xs font-medium text-[var(--color-link)] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative mt-1.5">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "login-password-error" : undefined
              }
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, password: "" }));
                setFormError("");
              }}
              className="w-full rounded-xl border border-[var(--color-border-input)] bg-[var(--color-canvas)] py-2.5 pr-11 pl-3.5 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-muted)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {fieldErrors.password && (
            <p
              id="login-password-error"
              className="mt-1.5 text-xs text-[var(--tone-danger-fg)]"
            >
              {fieldErrors.password}
            </p>
          )}
          {showForgotHelp && (
            <p className="mt-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-ink-muted)]">
              Ask your workspace owner to update your access under{" "}
              <strong className="text-[var(--color-ink)]">Team & Roles</strong>,
              or reach out to your account administrator.
            </p>
          )}
        </div>

        <button type="button" className="ui-button" onClick={async () => {
          try {
            const options = await api.loginBusinesses(email, password);
            setBusinesses(options); setBusinessId(options[0]?.id ?? "");
            setFormError(options.length ? "" : "No active business memberships.");
          } catch (err) { setFormError(err instanceof Error ? err.message : "Could not list businesses."); }
        }}>Choose business</button>
        {businesses.length > 0 && <label className="ui-field">Business
          <select value={businessId} onChange={event => setBusinessId(event.target.value)}>
            {businesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>}
        <button
          type="submit"
          disabled={loginMutation.isPending || review.isPending}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2.5 font-[family-name:var(--font-ui-control)] text-sm font-semibold text-[var(--color-accent-contrast)] transition-all duration-150 hover:bg-[var(--color-accent-hover)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
        >
          {loginMutation.isPending && (
            <Loader2 size={16} className="animate-spin" />
          )}
          {loginMutation.isPending ? "Signing in…" : "Sign in"}
        </button>
        <button
          type="button"
          className="ui-link"
          disabled={review.isPending || loginMutation.isPending}
          onClick={() => {
            const input = LoginInput.safeParse({ email, password });
            if (!input.success) {
              setFormError(
                "Enter your email and password to review invitations.",
              );
              return;
            }
            setFormError("");
            review.mutate(input.data);
          }}
        >
          Review invitations
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-ink-muted)]">
        Don&apos;t have an account?{" "}
        <Link
          to="/signup"
          className="font-medium text-[var(--color-link)] underline underline-offset-4 transition-colors hover:text-[var(--color-accent-hover)]"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
