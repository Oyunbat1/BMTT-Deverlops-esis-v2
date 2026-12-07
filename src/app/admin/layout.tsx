import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFrame, AdminFrameFallback } from "@/components/admin/AdminFrame";
import { sectionsFor } from "@/lib/admin-sections";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "Удирдлагын цонх", template: "%s · Удирдлага · ESIS Developers" },
  robots: { index: false, follow: false },
};

/** Staff only. The session is read behind Suspense, so the frame's outline shows at once. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh bg-canvas">
      <Suspense fallback={<AdminFrameFallback />}>
        <Frame>{children}</Frame>
      </Suspense>
    </div>
  );
}

async function Frame({ children }: { children: React.ReactNode }) {
  const user = await requireStaff("/admin");
  return (
    <AdminFrame user={{ name: user.name, username: user.username, role: user.role }} sections={sectionsFor(user.role)}>
      {children}
    </AdminFrame>
  );
}
