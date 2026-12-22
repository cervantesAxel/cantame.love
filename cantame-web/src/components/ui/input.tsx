import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const fieldClasses =
  "w-full rounded-2xl border border-ink-800/10 bg-white px-4 text-base text-ink-800 shadow-sm outline-none transition placeholder:text-ink-400 focus:border-rose-400 focus:ring-4 focus:ring-rose-400/20 disabled:opacity-60 aria-[invalid=true]:border-rose-600";

function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldClasses, "h-13", className)} {...props} />;
}

function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldClasses, "min-h-28 resize-y py-3 leading-relaxed", className)} {...props} />;
}

export { Input, Textarea };
