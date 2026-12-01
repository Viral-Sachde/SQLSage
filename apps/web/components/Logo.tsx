/**
 * SQLsage symbol: an engineered S drawn as one continuous stroke through three
 * horizontal database layers, terminating in two connection nodes.
 */
export function Symbol({ size = 24, className, title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M24 6H12a5 5 0 0 0 0 10h8a5 5 0 0 1 0 10H8" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="6" r="2.6" fill="currentColor" />
      <circle cx="8" cy="26" r="2.6" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`wordmark ${className ?? ""}`}>
      <Symbol size={22} />
      <span>
        SQL<span className="wordmark-light">sage</span>
      </span>
    </span>
  );
}
