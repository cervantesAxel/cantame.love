import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/cn";
import { HEART } from "@/components/vinyl/cover-art";

/** The record with a heart: the mark of Cántame */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" aria-hidden className={cn("size-8 shrink-0", className)}>
      <circle r="20" fill="#33204a" />
      <circle r="13.5" fill="none" stroke="#fff" strokeOpacity=".12" />
      <circle r="9" fill="#f0708d" />
      <path d={HEART} fill="#33204a" transform="translate(-5.6 -5.2) scale(.112)" />
    </svg>
  );
}

/** "Cántame" in italics with "de corazonmio.love" under it. The accent is part of the name. */
function Logo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2.5 rounded-md outline-none", className)}>
      <LogoMark className="transition-transform duration-300 group-hover:rotate-12" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[1.45rem] font-extrabold italic tracking-tight", onDark ? "text-white" : "text-plum")}>
          Cántame
        </span>
        <span className={cn("mt-0.5 text-[0.68rem] font-medium", onDark ? "text-mist" : "text-ink-soft")}>de corazonmio.love</span>
      </span>
    </Link>
  );
}

export { Logo, LogoMark };
