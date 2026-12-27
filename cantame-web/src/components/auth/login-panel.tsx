import { useState } from "react";
import { useTranslation } from "react-i18next";
import { embeddedApp, isEmbeddedBrowser } from "@/lib/embedded-browser";
import type { LoginVariant } from "@/lib/login-variant";
import { EmbeddedBrowserNotice } from "./embedded-browser-notice";
import { GoogleButton } from "./google-button";
import { LoginPrivacy } from "./login-privacy";

type LoginPanelProps = {
  /** What the person is coming to do: it decides the title and the text */
  variant: LoginVariant;
  /** Why the last Google round trip failed, if it did */
  error?: "email_not_verified" | "login_rejected" | "server_error";
  onBeforeLeave?: () => void;
  /** Whose browser it is; the real one by default. It is a parameter so it can be tried. */
  userAgent?: string;
};

/**
 * The right side of the login card: the title for where the person is going, the way in and what is done with their
 * data. Inside another app's browser, where Google refuses the login, all of that is replaced by how to get out of it.
 */
function LoginPanel({ variant, error, onBeforeLeave, userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent }: LoginPanelProps) {
  const { t } = useTranslation();
  const [forced, setForced] = useState(false);

  if (isEmbeddedBrowser(userAgent) && !forced) {
    return <EmbeddedBrowserNotice app={embeddedApp(userAgent)} onForce={() => setForced(true)} />;
  }

  return (
    <div>
      <h1 className="text-[2.6rem] leading-[1.05] font-extrabold text-ink sm:text-[3.4rem]">
        {t(`login.variants.${variant}.lead`)} <em className="block text-rose">{t(`login.variants.${variant}.accent`)}</em>
      </h1>
      <p className="mt-3 text-lg text-ink-soft">{t(`login.variants.${variant}.text`)}</p>

      {/* Right above the button: it is where the person's eyes are when they have to try again */}
      {error && (
        <p role="alert" className="mt-6 rounded-2xl bg-blush px-4 py-3 text-sm text-rose">
          {t(`login.errors.${error}`)}
        </p>
      )}

      <GoogleButton className={error ? "mt-3 w-full" : "mt-7 w-full"} onBeforeLeave={onBeforeLeave} />
      <LoginPrivacy />
    </div>
  );
}

export { LoginPanel };
