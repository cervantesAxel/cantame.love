import { createFileRoute } from "@tanstack/react-router";
import { PrivacyNotice } from "@/components/legal/privacy-notice";
import { PageShell } from "@/components/layout/page-shell";

// Public: it has to be readable before signing in, and from the link of a serenade
export const Route = createFileRoute("/privacidad")({ component: Privacy });

function Privacy() {
  return (
    <PageShell className="max-w-3xl">
      <PrivacyNotice />
    </PageShell>
  );
}
