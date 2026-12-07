import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser, CatalogSkeleton } from "@/components/CatalogBrowser";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "API каталог" };

export default function ApisPage() {
  return (
    <>
      <PageHero
        title="API каталог"
        lead="Домэйн, хандалтын төрлөөр шүүж, endpoint бүрийн баримт, жишээ код, sandbox-ыг үзнэ. Хайлт руу «/» товчоор шилжинэ."
      />
      <div className="mx-auto max-w-page px-5 py-10 sm:px-8 sm:py-12">
        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogBrowser />
        </Suspense>
      </div>
    </>
  );
}
