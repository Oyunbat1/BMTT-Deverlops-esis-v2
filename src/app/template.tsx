import { ViewTransition } from "react";

/**
 * Route transitions. A template (unlike the layout) remounts on every
 * navigation, so this ViewTransition plays its exit on the old page and its
 * enter on the new one. Next.js runs <Link> navigations as transitions, so the
 * browser's View Transitions API animates them; see `.page` in globals.css.
 * default="none" keeps in-page updates (Suspense reveals, filters) still.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
