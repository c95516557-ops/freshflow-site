export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" className="fill-primary" />
      <path
        d="M46 16c-16 0-27 8-27 20 0 3 1 6 2 8 3-9 9-15 17-19-7 6-12 13-14 23h4c1-3 2-5 3-7 9 1 17-7 15-25z"
        className="fill-primary-foreground"
      />
    </svg>
  );
}
