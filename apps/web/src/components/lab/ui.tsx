"use client";

import { toast } from "sonner";

import { short } from "@/lib/merkle";
import { cn } from "@/lib/utils";

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "ghost" | "danger";
  icon?: boolean;
};

export function Btn({ variant = "default", icon, className, ...props }: BtnProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md text-[12.5px] font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5",
        icon ? "size-6 justify-center" : "h-7 px-2.5",
        variant === "default" && "border bg-card shadow-[0_1px_1px_rgb(0_0_0/0.04)] hover:bg-muted",
        variant === "primary" && "bg-accent text-white shadow-sm hover:brightness-110",
        variant === "ghost" && "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
        variant === "danger" && "text-danger hover:bg-danger-soft",
        className,
      )}
      {...props}
    />
  );
}

type Option<T> = { value: T; label: React.ReactNode; disabled?: boolean };

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border bg-muted p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex h-6 items-center gap-1.5 rounded-md px-3 text-[12px] font-medium transition-colors disabled:opacity-40 [&_svg]:size-3.5",
            value === option.value
              ? "bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function HashText({ value, n = 8, className }: { value: string; n?: number; className?: string }) {
  return (
    <button
      type="button"
      title={`${value}\nClick to copy`}
      onClick={(e) => {
        e.stopPropagation();
        navigator.clipboard?.writeText(value).then(
          () => toast.success("Hash copied"),
          () => toast.error("Could not copy"),
        );
      }}
      className={cn("rounded px-1 font-mono text-[11.5px] hover:bg-foreground/[0.06]", className)}
    >
      {short(value, n)}…
    </button>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2 pt-4 pb-1 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">
      {children}
    </div>
  );
}
