import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "../../shared/ui/BrandMark";

export function AuthLayout({
  title,
  subtitle,
  children,
  rightPanel,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  rightPanel: ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-[var(--color-canvas)] font-[family-name:var(--font-ui)] text-[var(--color-ink)] selection:bg-[var(--color-accent)] selection:text-[var(--color-accent-contrast)] lg:grid-cols-2">
      {/* Left Panel: Form */}
      <main className="flex flex-col justify-between bg-[var(--color-surface-raised)] px-4 py-8 sm:px-8 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            aria-label="Back to reachOut home"
          >
            <BrandMark className="h-8 w-auto" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            <ArrowLeft size={14} />
            Back to home
          </Link>
        </div>

        <div className="mx-auto my-10 w-full max-w-md">
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            {subtitle}
          </p>
          <div className="mt-7">{children}</div>
        </div>

        <p className="text-xs text-[var(--color-ink-muted)]">
          Protected with encrypted sessions & role-based workspace access.
        </p>
      </main>

      {/* Right Panel: Visual Brand Side */}
      <aside className="relative hidden overflow-hidden border-l border-[var(--color-border)] bg-[var(--color-surface)] p-12 lg:flex lg:flex-col lg:justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[var(--color-accent)]/12 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-8 h-72 w-72 rounded-full bg-[var(--color-rule)]/10 blur-[110px]"
        />
        <div className="relative mx-auto w-full max-w-md">{rightPanel}</div>
      </aside>
    </div>
  );
}
