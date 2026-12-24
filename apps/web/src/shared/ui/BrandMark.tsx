export function BrandMark({
  compact = false,
  mono = false,
  className,
}: {
  compact?: boolean;
  mono?: boolean;
  className?: string;
}) {
  const src = compact
    ? "/brand/reachout-icon.svg"
    : mono
      ? "/brand/reachout-logo-mono.svg"
      : "/brand/reachout-logo.svg";
  const baseClass = compact ? "ui-brand-icon" : "ui-brand";
  return (
    <img
      className={className ? `${baseClass} ${className}` : baseClass}
      src={src}
      width={compact ? 40 : 194}
      height={compact ? 28 : 54}
      alt="reachOut"
    />
  );
}

export function Loading({ children }: { children: string }) {
  return (
    <p className="ui-loading" role="status">
      <span className="ui-spinner" aria-hidden="true">
        <BrandMark compact />
      </span>
      {children}
    </p>
  );
}
