import { Link } from "@tanstack/react-router";
import type { ComponentPropsWithoutRef } from "react";
import { APP_ROUTE } from "@/lib/app-route";

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & { signedIn: boolean };

/**
 * The way into "Mi mariachi". Without a session it goes through the login remembering where the person was going,
 * or a new user would come back from Google to the serenade (closed most of the year) instead of to their mariachi.
 * Every entry to the mariachi from outside goes through here so none of them can forget it.
 */
function MariachiLink({ signedIn, ...props }: Props) {
  return signedIn ? (
    <Link to={APP_ROUTE.MARIACHI} {...props} />
  ) : (
    <Link to={APP_ROUTE.LOGIN} search={{ redirect: APP_ROUTE.MARIACHI }} {...props} />
  );
}

export { MariachiLink };
