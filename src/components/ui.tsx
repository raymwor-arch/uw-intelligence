import { useEffect, useId, useRef, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, type InputHTMLAttributes, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import type { Outcome, Overall } from "@/lib/uw/types";
import { OUTCOME_LABEL, OUTCOME_ZH, OVERALL_LABEL, OVERALL_ZH } from "@/lib/uw/format";

export function Button({
  variant = "quiet",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "quiet" | "ghost" | "danger" }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-copper text-ink hover:bg-copper/90",
        variant === "quiet" && "border border-line bg-raised text-fg hover:bg-surface",
        variant === "ghost" && "text-fg hover:bg-raised",
        variant === "danger" && "border border-terra/40 bg-terra-bg text-terra hover:bg-terra-bg/80",
        className,
      )}
    />
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-lg border border-line bg-surface", className)}>{children}</section>;
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-xs font-medium tracking-widest text-copper uppercase">{children}</p>;
}

const TONES = {
  TRIGGERED: "bg-terra-bg text-terra",
  REFERRAL_REQUIRED: "bg-terra-bg text-terra",
  UNKNOWN: "bg-amber-bg text-amber",
  NEEDS_REVIEW: "bg-amber-bg text-amber",
  NOT_TRIGGERED: "bg-sage-bg text-sage",
  NO_TRIGGER_IDENTIFIED: "bg-sage-bg text-sage",
  CONFLICT: "bg-rose-bg text-rose",
  NOT_APPLICABLE: "bg-raised text-muted",
} as const;

export function StatusBadge({ value }: { value: Outcome | Overall }) {
  const zh = value in OUTCOME_ZH ? OUTCOME_ZH[value as Outcome] : OVERALL_ZH[value as Overall];
  const en = value in OUTCOME_LABEL ? OUTCOME_LABEL[value as Outcome] : OVERALL_LABEL[value as Overall];
  return (
    <span className={cn("inline-flex min-h-7 flex-col items-start justify-center rounded-md px-2 py-1 text-xs font-medium leading-tight", TONES[value])}>
      <span>{zh}</span>
      <span className="font-normal opacity-80">{en}</span>
    </span>
  );
}

export function TextField({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <label className="grid gap-1 text-sm" htmlFor={id}>
      <span className="font-medium">{label}</span>
      <input
        id={id}
        {...props}
        className="min-h-11 rounded-md border border-line bg-bg px-3 text-fg outline-none"
      />
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function SelectField({
  label,
  hint,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <label className="grid gap-1 text-sm" htmlFor={id}>
      <span className="font-medium">{label}</span>
      <select id={id} {...props} className="min-h-11 rounded-md border border-line bg-bg px-3 text-fg">
        {children}
      </select>
      {hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function AreaField({
  label,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId();
  return (
    <label className="grid gap-1 text-sm" htmlFor={id}>
      <span className="font-medium">{label}</span>
      <textarea id={id} {...props} className="min-h-28 rounded-md border border-line bg-bg px-3 py-2 text-fg" />
    </label>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  danger,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="confirm-title"
    >
      <h2 id="confirm-title" className="font-serif text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-muted">{body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button>
        <Button variant="quiet" onClick={onClose}>Cancel</Button>
      </div>
    </dialog>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <Panel className="px-5 py-8">
      <h2 className="font-serif text-2xl">{title}</h2>
      <p className="mt-2 max-w-xl text-sm text-muted">{body}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </Panel>
  );
}
