import { Suspense } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSession } from "@/lib/session";

/** Public pages: the scroll-morph header, the page, the footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* the shell ships the signed-out header; the session swaps in Гарах at request time */}
      <Suspense fallback={<SiteHeader />}>
        <SessionHeader />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

async function SessionHeader() {
  const u = await getSession();
  return <SiteHeader user={u ? { name: u.name, staff: u.role !== "partner" } : null} />;
}
