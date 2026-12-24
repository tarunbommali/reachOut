import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from "lucide-react";
import { SignupInput, type AuthUser } from "@reachout/contracts";
import { api } from "../../shared/api/client";
import { AuthLayout } from "./AuthLayout";

const SETUP_CHECKLIST = [
  {
    title: "Private business workspace",
    description: "Your documents, leads, and call recordings stay strictly yours.",
  },
  {
    title: "Owner role & team permissions",
    description: "Invite Managers and Staff whenever you are ready to share the load.",
  },
  {
    title: "Starter wallet & free trial credits",
    description: "Test live chat replies and phone calls before choosing a paid plan.",
  },
  {
    title: "Full activity history",
    description: "Every conversation, booking, and team change recorded automatically.",
  },
];

const PLAN_LABELS: Record<string, string> = {
  starter: "Starter ($49/mo)",
  growth: "Growth ($149/mo)",
  enterprise: "Enterprise (Custom)",
};

function getPasswordStrength(value: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!value) return { score: 0, label: "", color: "bg-[var(--color-border)]" };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/[0-9]/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-emerald-500" };
  return { score: 4, label: "Strong", color: "bg-emerald-500" };
}

export function SignupPage({
  onAuthenticated,
}: {
  onAuthenticated: (user: AuthUser) => void;
}) {
  const [searchParams] = useSearchParams();
  const planKey = (searchParams.get("plan") ?? "").toLowerCase();
  const selectedPlanLabel = PLAN_LABELS[planKey];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const signupMutation = useMutation({
    mutationFn: api.signup,
    onSuccess: (res) => onAuthenticated(res.user),
    onError: (err) => setFormError(err.message),
  });

  const strength = getPasswordStrength(password);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    const parsed = SignupInput.safeParse({
      name,
      email,
      businessName,
      password,
    });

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
    signupMutation.mutate(parsed.data);
  }

  const rightPanel = (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-7 shadow-lg shadow-black/5">
      <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-medium text-[var(--color-accent)]">
        <Sparkles size={13} />
        Ready in under 30 seconds
      </div>

      <h2 className="mt-4 font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--color-ink)]">
        What gets set up right away
      </h2>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        Your owner account creates everything your team needs to start.
      </p>

      <ul className="mt-6 space-y-4">
        {SETUP_CHECKLIST.map((item) => (
          <li key={item.title} className="flex items-start gap-3">
            <CheckCircle2
              size={18}
              className="mt-0.5 shrink-0 text-[var(--color-accent)]"
            />
            <div>
              <p className="text-sm font-medium text-[var(--color-ink)]">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <AuthLayout
      title="Create your workspace"
      subtitle="Set up your owner account and launch your AI chat and calling workspace."
      rightPanel={rightPanel}
    >
      {selectedPlanLabel && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] px-4 py-2.5 text-xs">
          <span className="font-medium text-[var(--color-accent)]">
            Selected plan: {selectedPlanLabel}
          </span>
          <Link
            to="/#pricing"
            className="text-[var(--color-ink-muted)] underline underline-offset-2 hover:text-[var(--color-ink)]"
          >
            Change
          </Link>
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
            htmlFor="signup-name"
            className="block text-sm font-medium text-[var(--color-ink)]"
          >
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="Alex Rivera"
            value={name}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "signup-name-error" : undefined}
            onChange={(e) => {
              setName(e.target.value);
              setFieldErrors((prev) => ({ ...prev, name: "" }));
              setFormError("");
            }}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-border-input)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-muted)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
            required
          />
          {fieldErrors.name && (
            <p
              id="signup-name-error"
              className="mt-1.5 text-xs text-[var(--tone-danger-fg)]"
            >
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-sm font-medium text-[var(--color-ink)]"
          >
            Work email
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="alex@company.com"
            value={email}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((prev) => ({ ...prev, email: "" }));
              setFormError("");
            }}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-border-input)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-muted)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
            required
          />
          {fieldErrors.email && (
            <p
              id="signup-email-error"
              className="mt-1.5 text-xs text-[var(--tone-danger-fg)]"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-business"
            className="block text-sm font-medium text-[var(--color-ink)]"
          >
            Business name
          </label>
          <input
            id="signup-business"
            type="text"
            autoComplete="organization"
            placeholder="Northstar Dental"
            value={businessName}
            aria-invalid={Boolean(fieldErrors.businessName)}
            aria-describedby={
              fieldErrors.businessName ? "signup-business-error" : undefined
            }
            onChange={(e) => {
              setBusinessName(e.target.value);
              setFieldErrors((prev) => ({ ...prev, businessName: "" }));
              setFormError("");
            }}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-border-input)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-muted)] transition-colors focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20"
            required
          />
          {fieldErrors.businessName && (
            <p
              id="signup-business-error"
              className="mt-1.5 text-xs text-[var(--tone-danger-fg)]"
            >
              {fieldErrors.businessName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-[var(--color-ink)]"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "signup-password-error" : undefined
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

          {password.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="grid flex-1 grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((segment) => (
                  <span
                    key={segment}
                    className={`h-1 rounded-full transition-colors ${
                      segment <= strength.score
                        ? strength.color
                        : "bg-[var(--color-border)]"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-medium text-[var(--color-ink-muted)]">
                {strength.label}
              </span>
            </div>
          )}

          {fieldErrors.password && (
            <p
              id="signup-password-error"
              className="mt-1.5 text-xs text-[var(--tone-danger-fg)]"
            >
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={signupMutation.isPending}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2.5 font-[family-name:var(--font-ui-control)] text-sm font-semibold text-[var(--color-accent-contrast)] transition-all duration-150 hover:bg-[var(--color-accent-hover)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
        >
          {signupMutation.isPending && (
            <Loader2 size={16} className="animate-spin" />
          )}
          {signupMutation.isPending ? "Creating workspace…" : "Create workspace"}
        </button>

        <p className="text-center text-xs text-[var(--color-ink-muted)]">
          By creating a workspace, you agree to our Terms of Service and Privacy
          Policy.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-ink-muted)]">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-[var(--color-link)] underline underline-offset-4 transition-colors hover:text-[var(--color-accent-hover)]"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
