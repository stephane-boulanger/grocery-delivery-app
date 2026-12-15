import type { ReactNode } from "react";

interface StatusMessageProps {
  title: string;
  children?: ReactNode;
  tone?: "neutral" | "error";
  /** 1 when the message is the whole page, 2 when it sits under the page heading. */
  level?: 1 | 2;
}

export function StatusMessage({ title, children, tone = "neutral", level = 1 }: StatusMessageProps) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={`status status-${tone}`} role={tone === "error" ? "alert" : "status"}>
      <Heading className="status-title">{title}</Heading>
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
