import { createFileRoute, redirect } from "@tanstack/react-router";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SeasonPanel } from "@/components/landing/season-panel";
import { consumeRedirect } from "@/lib/redirect";
import { loadUserOrNull } from "@/lib/session";

export const Route = createFileRoute("/")({
  // The API sends everybody back to "/" after a Google login. If the person was on their way somewhere
  // (a protected page they opened while logged out), take them there now that the session exists.
  beforeLoad: async ({ context }) => {
    const user = await loadUserOrNull(context.queryClient);
    const destination = user ? consumeRedirect() : null;
    if (destination) throw redirect({ href: destination });
  },
  component: Landing,
});

function Landing() {
  return (
    <>
      <Hero />
      <Features />
      <div className="py-16">
        <SeasonPanel />
      </div>
      <HowItWorks />
    </>
  );
}
