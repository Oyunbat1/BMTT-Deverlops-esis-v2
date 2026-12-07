"use client";

import { Eye, EyeOff, KeyRound, ListTree, Loader2, MessageSquareText, X } from "lucide-react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { useActionState, useId, useState } from "react";
import { signIn, type SignInState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/*
 * Sign-in, after the v1 portal's dialog (developer-esis/src/components/loginDialog.js).
 * Username + password signs in for real against the demo accounts (src/lib/demo-accounts.ts).
 * Microsoft and ДАН are still design only. Phase 2 wire-up map to v1:
 *   username + password → HUB_ENTRY_SOURCE_CREDENTIALS (partner) / staff accounts (admin)
 *   Microsoft           → next-auth signIn("azure-ad", { callbackUrl: "/auth/bridge" })
 *   ДАН                 → /api/sso/start?type=<citizen|org>
 */

const FEATURES = [
  { icon: ListTree, text: "API жагсаалт, бүтэц, параметрүүдийг нэг дор" },
  { icon: KeyRound, text: "Токен ашиглан тест хийх боломж" },
  { icon: MessageSquareText, text: "Санал хүсэлтийг шийдвэрлэх" },
];

const FIELD =
  "h-11 rounded-xl border-line bg-white px-3.5 text-base text-navy placeholder:text-ink-muted/70 focus-visible:border-royal ";

/** The two-panel sign-in card. `heading` lets the dialog use its accessible title. */
export function LoginCard({
  next,
  heading: Heading = "h1",
  description: Description = "p",
}: {
  next?: string;
  heading?: React.ElementType;
  description?: React.ElementType;
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  const [sso, setSso] = useState(false);
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, null);

  return (
    <div className="grid overflow-hidden rounded-3xl bg-white md:grid-cols-[0.9fr_1.1fr]">
      {/* brand side */}
      <div className="relative hidden flex-col bg-navy p-10 text-white md:flex">
        <div className="flex items-center gap-3">
          <Image src="/brand/bmtt-mark-blue.png" alt="" width={44} height={44} className="size-11 brightness-0 invert" />
          <div className="leading-tight">
            <p className="text-lg font-bold tracking-tight">ESIS Developers</p>
            <p className="text-sm text-on-dark-muted">БМТТ-ийн HUB</p>
          </div>
        </div>
        <p className="mt-8 text-base leading-7 text-on-dark-muted">
          Боловсролын системүүдээс гарч буй API-г харах, турших, интеграц хийх зориулалттай платформ.
        </p>
        <ul className="mt-6 space-y-3.5">
          {FEATURES.map(({ icon: I, text }) => (
            <li key={text} className="flex items-start gap-3 text-sm leading-6">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-white/12">
                <I className="size-3.5" aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <span className="mt-auto block h-1 w-10 rounded bg-gold" aria-hidden />
      </div>

      {/* form side */}
      <div className="relative px-6 py-9 sm:px-12 sm:py-12">
        <Heading className="text-3xl font-extrabold tracking-tight text-navy">Нэвтрэх</Heading>
        <Description className="mt-2 text-base text-ink-muted">Өөрийн эрхээр системд нэвтэрч үргэлжлүүлнэ үү.</Description>

        <form action={action} className="mt-7 space-y-4">
          {next && <input type="hidden" name="next" value={next} />}
          <div>
            <label htmlFor={`${id}-user`} className="mb-1.5 block text-sm font-semibold text-navy">
              Хэрэглэгчийн нэр
            </label>
            <Input
              id={`${id}-user`}
              name="username"
              autoComplete="username"
              required
              aria-invalid={state ? true : undefined}
              aria-describedby={state ? `${id}-err` : undefined}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor={`${id}-pass`} className="mb-1.5 block text-sm font-semibold text-navy">
              Нууц үг
            </label>
            <div className="relative">
              <Input
                id={`${id}-pass`}
                name="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                aria-invalid={state ? true : undefined}
                aria-describedby={state ? `${id}-err` : undefined}
                className={`${FIELD} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Нууц үгийг нуух" : "Нууц үгийг харах"}
                aria-pressed={show}
                className="focus-ring absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-ink-muted hover:bg-tint hover:text-navy"
              >
                {show ? <EyeOff className="size-4.5" aria-hidden /> : <Eye className="size-4.5" aria-hidden />}
              </button>
            </div>
          </div>
          {state && (
            <p id={`${id}-err`} role="alert" className="rounded-xl bg-err/8 px-3.5 py-2.5 text-sm font-medium text-err">
              {state.error}
            </p>
          )}
          <Button type="submit" size="xl" className="w-full" disabled={pending}>
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {pending ? "Шалгаж байна…" : "Нэвтрэх"}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-ink-muted">
          <span className="h-px flex-1 bg-line" />
          эсвэл
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button type="button" variant="outline" size="xl" onClick={() => setSso(true)}>
            <Image src="/brand/microsoft.svg" alt="" width={18} height={18} className="size-4.5" />
            Microsoft
          </Button>
          <Button type="button" variant="outline" size="xl" onClick={() => setSso(true)} aria-label="ДАН системээр нэвтрэх">
            <Image src="/brand/dan.png" alt="" width={72} height={18} className="h-3.5 w-auto" />
            <span className="text-ink-muted">систем</span>
          </Button>
        </div>

        <p role="status" className={`mt-5 rounded-xl bg-tint px-4 py-3 text-sm leading-6 text-navy ${sso ? "" : "sr-only"}`}>
          {sso && "Microsoft, ДАН-аар нэвтрэх нь удахгүй холбогдоно. Одоогоор нэр, нууц үгээр нэвтэрнэ үү."}
        </p>
      </div>
    </div>
  );
}

export function LoginDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-navy-deep/40 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[61] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[880px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl shadow-pop duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <LoginCard heading={Dialog.Title} description={Dialog.Description} />
          <Dialog.Close className="focus-ring absolute top-4 right-4 grid size-9 place-items-center rounded-full text-ink-muted transition-colors hover:bg-tint hover:text-navy" aria-label="Хаах">
            <X className="size-4.5" aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
