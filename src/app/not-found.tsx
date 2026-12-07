import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-32 text-center">
          <p className="font-mono text-sm text-royal">404</p>
          <h1 className="mt-3 text-3xl leading-[1.15] font-extrabold tracking-tight text-navy">
            Хуудас олдсонгүй
          </h1>
          <p className="mt-3 text-ink-muted">
            Хайсан API эсвэл хуудас устсан, эсвэл хаяг буруу байна.
          </p>
          <div className="mt-8">
            <ButtonLink href="/apis">API каталог руу буцах</ButtonLink>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
