import { useState } from "react";
import { isEmbeddedBrowser } from "@/lib/embedded-browser";
import { EmbeddedBrowserNotice } from "./embedded-browser-notice";
import { GoogleButton } from "./google-button";

type LoginActionProps = {
  className?: string;
  onBeforeLeave?: () => void;
  /** Whose browser it is; the real one by default. It is a parameter so it can be tried. */
  userAgent?: string;
};

/** The way in: the Google button, or, inside another app's browser where Google refuses the login, how to get out of it */
function LoginAction({ className, onBeforeLeave, userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent }: LoginActionProps) {
  const [forced, setForced] = useState(false);
  if (isEmbeddedBrowser(userAgent) && !forced) return <EmbeddedBrowserNotice onForce={() => setForced(true)} />;
  return <GoogleButton className={className} onBeforeLeave={onBeforeLeave} />;
}

export { LoginAction };
