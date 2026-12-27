import { Link } from "@tanstack/react-router";
import { Trans } from "react-i18next";

/**
 * One paragraph under the button, 14 px at least: what is used and the way to the notice. The link is named
 * privacyLink and not link: `<link>` is an empty HTML element, so the text inside it would be left out of the link.
 */
function LoginPrivacy({ className }: { className?: string }) {
  return (
    <p className={className ?? "mt-5 text-sm leading-relaxed text-ink-soft"}>
      <Trans
        i18nKey="login.privacy"
        components={{ privacyLink: <Link to="/privacidad" className="font-semibold text-rose underline underline-offset-2" /> }}
      />
    </p>
  );
}

export { LoginPrivacy };
