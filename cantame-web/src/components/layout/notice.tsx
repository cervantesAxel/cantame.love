import type { ReactNode } from "react";

/** A centered message with an optional action: empty states, errors, "not found" */
function Notice({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mx-auto max-w-lg rounded-[28px] bg-white p-10 text-center shadow-soft">
      <h1 className="font-display text-3xl font-bold text-ink">{title}</h1>
      {children && <p className="mt-3 text-ink-soft">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export { Notice };
