import type { ReactNode } from "react";

interface StatusMessageProps {
  title: string;
  children?: ReactNode;
  tone?: "neutral" | "error";
}

export function StatusMessage({ title, children, tone = "neutral" }: StatusMessageProps) {
  return (
    <div className={`status status-${tone}`} role={tone === "error" ? "alert" : "status"}>
      <p className="status-title">{title}</p>
      {children}
    </div>
  );
}

export function LoadingMessage({ label }: { label: string }) {
  return (
    <div className="status" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p className="status-title">{label}</p>
    </div>
  );
}
