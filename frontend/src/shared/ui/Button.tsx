import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { isSafeHref } from "../lib/validation";

export type ButtonVariant = "primary" | "secondary" | "stop" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", fullWidth = false, type = "button", className, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-variant={variant}
      data-full={fullWidth || undefined}
      className={className ? `ui-btn ${className}` : "ui-btn"}
      {...props}
    />
  );
});

export interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  function ButtonLink(
    { variant = "secondary", fullWidth = false, className, to, ...props },
    ref,
  ) {
    const safeTo = typeof to === "string" && !isSafeHref(to) ? "/app/dashboard" : to;
    return (
      <Link
        ref={ref}
        to={safeTo}
        data-variant={variant}
        data-full={fullWidth || undefined}
        className={className ? `ui-btn ${className}` : "ui-btn"}
        {...props}
      />
    );
  },
);
