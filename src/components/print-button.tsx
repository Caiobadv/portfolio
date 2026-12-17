"use client";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn-signal" onClick={() => window.print()}>
      {label}
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M3 13h10" />
      </svg>
    </button>
  );
}
