import { Download } from "lucide-react";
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
      >
        <a
          href="/api/openapi"
          download="esis-openapi.json"
          className="focus-ring mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15"
        >
          <Download className="size-4" aria-hidden />
          OpenAPI файл татах (JSON)
        </a>
      </PageHero>
      <div className="mx-auto max-w-page px-5 py-10 sm:px-8 sm:py-12">
        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogBrowser />
        </Suspense>
      </div>
    </>
  );
}
