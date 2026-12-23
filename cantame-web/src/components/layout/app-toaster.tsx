import { Toaster } from "sonner";
import { useShowBottomNav } from "@/hooks/use-app-chrome";
import useMediaQuery, { PHONE_QUERY } from "@/hooks/use-media-query";

/** Over the phone's bottom bar, not behind it */
const ABOVE_BOTTOM_NAV = { bottom: "calc(4.5rem + env(safe-area-inset-bottom))" };

function AppToaster() {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const lifted = useShowBottomNav() && isPhone;
  return (
    <Toaster
      position="bottom-center"
      offset={lifted ? ABOVE_BOTTOM_NAV : undefined}
      mobileOffset={lifted ? ABOVE_BOTTOM_NAV : undefined}
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border-plum/10 !bg-white !font-sans !text-ink !shadow-soft",
          description: "!text-ink-soft",
        },
      }}
    />
  );
}

export { AppToaster };
