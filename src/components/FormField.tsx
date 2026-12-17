import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";

export const fieldClass =
  "mt-2 w-full rounded-sm border border-border-strong bg-surface px-4 py-2.5 text-base text-foreground outline-none transition-all duration-200 ease-out placeholder:text-foreground-muted/80 focus:border-brand focus:ring-2 focus:ring-brand/20 aria-[invalid=true]:border-clay sm:text-sm";

/** Props that tie an input to its label and error message. */
export function fieldA11y(id: string, error?: string) {
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined } as const;
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs text-clay-dark">
      <AlertCircle size={13} className="shrink-0" aria-hidden />
      {error}
    </p>
  );
}

/** Label + control + error. `optional` is the localized "optional" hint, shown only when passed. */
export function FormField({
  id,
  label,
  optional,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  optional?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium text-foreground-secondary">
        {label}
        {optional && <span className="font-normal text-foreground-muted"> ({optional})</span>}
      </label>
      {children}
      <FieldError id={id} error={error} />
    </div>
  );
}

export function ConsentCheckbox({
  id,
  checked,
  onChange,
  error,
  prefix,
  linkText,
  suffix,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  prefix: string;
  linkText: string;
  suffix: string;
}) {
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          {...fieldA11y(id, error)}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 rounded-sm border-border-strong accent-[var(--brand-fill)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        />
        <label htmlFor={id} className="text-sm leading-relaxed text-foreground-secondary">
          {prefix}
          <Link href="/privacy" target="_blank" className="text-brand-dark underline underline-offset-2 hover:text-brand">
            {linkText}
          </Link>
          {suffix}
        </label>
      </div>
      <FieldError id={id} error={error} />
    </div>
  );
}
