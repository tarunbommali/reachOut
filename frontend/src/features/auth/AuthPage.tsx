import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { LoginInput, SignupInput, type AuthUser } from "@reachout/contracts";
import { api } from "../../shared/api/client";
import { BrandMark } from "../../shared/ui/BrandMark";
import { Button } from "../../shared/ui/Button";
import { Field } from "../../shared/ui/Field";
import { Notice, Stack } from "../../shared/ui/Layout";

export function AuthPage({
  initialNotice,
  onAuthenticated,
}: {
  initialNotice?: string;
  onAuthenticated: (user: AuthUser) => void;
}) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: (res) => onAuthenticated(res.user),
    onError: (err) => setFormError(err.message),
  });

  const signupMutation = useMutation({
    mutationFn: api.signup,
    onSuccess: (res) => onAuthenticated(res.user),
    onError: (err) => setFormError(err.message),
  });

  const busy = loginMutation.isPending || signupMutation.isPending;

  function switchMode(next: "login" | "signup") {
    setMode(next);
    setFieldErrors({});
    setFormError("");
    loginMutation.reset();
    signupMutation.reset();
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    if (mode === "login") {
      const parsed = LoginInput.safeParse({ email, password });
      if (!parsed.success) {
        const nextErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "form");
          nextErrors[key] = issue.message;
        }
        setFieldErrors(nextErrors);
        setFormError("Check the highlighted fields.");
        return;
      }
      setFieldErrors({});
      loginMutation.mutate(parsed.data);
      return;
    }

    const parsed = SignupInput.safeParse({ name, businessName, email, password });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setFormError("Check the highlighted fields.");
      return;
    }
    setFieldErrors({});
    signupMutation.mutate(parsed.data);
  }

  return (
    <main className="ui-signin">
      <BrandMark />
      <h1>{mode === "login" ? "Sign in to reachOut" : "Create your business workspace"}</h1>
      <p>
        {mode === "login"
          ? "Enter your email and password to open your workspace."
          : "Set up your business account, owner profile, and trial workspace."}
      </p>

      {initialNotice && (
        <Notice tone="warning" role="status">
          {initialNotice}
        </Notice>
      )}
      {formError && (
        <Notice tone="danger" role="alert">
          {formError}
        </Notice>
      )}

      <form className="ui-stack" noValidate onSubmit={handleSubmit}>
        {mode === "signup" && (
          <>
            <Field id="auth-name" label="Your name" error={fieldErrors.name}>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "auth-name-error" : undefined}
                onChange={(e) => {
                  setName(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, name: "" }));
                  setFormError("");
                }}
                required
              />
            </Field>
            <Field
              id="auth-business"
              label="Business name"
              error={fieldErrors.businessName}
            >
              <input
                id="auth-business"
                type="text"
                autoComplete="organization"
                value={businessName}
                aria-invalid={Boolean(fieldErrors.businessName)}
                aria-describedby={
                  fieldErrors.businessName ? "auth-business-error" : undefined
                }
                onChange={(e) => {
                  setBusinessName(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, businessName: "" }));
                  setFormError("");
                }}
                required
              />
            </Field>
          </>
        )}

        <Field id="auth-email" label="Work email" error={fieldErrors.email}>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "auth-email-error" : undefined}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((prev) => ({ ...prev, email: "" }));
              setFormError("");
            }}
            required
          />
        </Field>

        <Field
          id="auth-password"
          label="Password"
          hint={mode === "signup" ? "At least 8 characters." : undefined}
          error={fieldErrors.password}
        >
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "auth-password-error" : undefined
            }
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors((prev) => ({ ...prev, password: "" }));
              setFormError("");
            }}
            required
          />
        </Field>

        <Stack gap="sm">
          <Button type="submit" variant="primary" fullWidth disabled={busy}>
            {busy
              ? mode === "login"
                ? "Signing in…"
                : "Creating workspace…"
              : mode === "login"
                ? "Sign in"
                : "Create workspace"}
          </Button>

          <Button
            variant="ghost"
            fullWidth
            disabled={busy}
            onClick={() => switchMode(mode === "login" ? "signup" : "login")}
          >
            {mode === "login"
              ? "New business? Create an owner account"
              : "Already have an account? Sign in"}
          </Button>
        </Stack>
      </form>
    </main>
  );
}
