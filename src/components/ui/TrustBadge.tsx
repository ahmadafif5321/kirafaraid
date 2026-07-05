import type { ReactNode } from "react";

export default function TrustBadge({
  icon,
  label,
  className = "",
}: {
  icon?: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${className}`}
      style={{
        borderColor: "color-mix(in srgb, var(--kf-olive) 35%, transparent)",
        color: "var(--kf-olive)",
      }}
    >
      {icon && (
        <span aria-hidden="true" className="inline-flex h-3.5 w-3.5 items-center justify-center">
          {icon}
        </span>
      )}
      {label}
    </span>
  );
}
