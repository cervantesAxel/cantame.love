import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const fieldClasses =
  "w-full rounded-xl border border-plum/20 bg-white px-4 text-base text-ink outline-none transition placeholder:text-ink-soft/70 focus:border-rose focus:ring-4 focus:ring-rose/20 disabled:opacity-60 aria-[invalid=true]:border-rose";

function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldClasses, "h-13", className)} {...props} />;
}

function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldClasses, "min-h-28 resize-y py-3 leading-relaxed", className)} {...props} />;
}

export { Input, Textarea };
