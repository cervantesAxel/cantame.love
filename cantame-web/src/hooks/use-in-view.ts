import { type RefObject, useEffect, useState } from "react";

/** Whether any part of the element is on the screen. It starts as "yes", so nothing flashes before it is known. */
function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return inView;
}

export default useInView;
