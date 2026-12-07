import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginCard } from "@/components/LoginDialog";

export const metadata: Metadata = { title: "Нэвтрэх" };

/** Where protected pages send visitors who aren't signed in; `next` brings them back. */
export default function SignInPage({ searchParams }: PageProps<"/signin">) {
  return (
    <section className="bg-canvas">
      <div className="mx-auto max-w-[880px] px-4 pt-10 pb-20 sm:pt-16">
        <div className="rounded-3xl shadow-raised ring-1 ring-line">
          <Suspense fallback={<LoginCard />}>
            <Card searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function Card({ searchParams }: { searchParams: PageProps<"/signin">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginCard next={typeof next === "string" ? next : undefined} />;
}
