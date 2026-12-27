import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { GOOGLE_LOGIN_URL } from "@/lib/env";

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-5">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5Z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1Z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48Z" />
    </svg>
  );
}

/** Starts the Google login. It is a page navigation: the API answers with redirects, not JSON. */
function GoogleButton({ className, onBeforeLeave }: { className?: string; onBeforeLeave?: () => void }) {
  const { t } = useTranslation();
  return (
    <Button
      variant="outline"
      size="lg"
      // White with a plum edge of 2 px, the way Google's own button is: it is the one thing on the page that is not rose
      className={cn("border-2 border-plum", className)}
      onClick={() => {
        onBeforeLeave?.();
        window.location.assign(GOOGLE_LOGIN_URL);
      }}
    >
      <GoogleMark />
      {t("login.google")}
    </Button>
  );
}

export { GoogleButton };
