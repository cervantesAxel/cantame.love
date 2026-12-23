import { useSyncExternalStore } from "react";

/** Whether a CSS media query matches right now, and keeps up when the window changes */
function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** The phone layout: up to 767px, where the navigation moves to the bottom bar */
const PHONE_QUERY = "(max-width: 767px)";

export { PHONE_QUERY };
export default useMediaQuery;
