import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/cn";

function HeartMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)} fill="none">
      <path
        d="M16 26s-9-5.4-9-11.6A5.1 5.1 0 0 1 16 11.3a5.1 5.1 0 0 1 9 3.1C25 20.6 16 26 16 26Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M25.5 5.5v4M23.5 7.5h4M7 4v3M5.5 5.5h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2 rounded-full outline-none", className)}>
      <HeartMark className="text-rose-600 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
      <span className="font-display text-xl font-bold tracking-tight text-ink-900">
        corazonmio<span className="font-semibold italic text-rose-600">.love</span>
      </span>
    </Link>
  );
}

export { HeartMark, Logo };
