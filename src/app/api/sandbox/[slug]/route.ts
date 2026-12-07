import { envelope, getApi } from "@/lib/catalog";

/**
 * Sandbox responses for the "Туршиж үзэх" console.
 * Returns the catalog sample wrapped in hubv2's envelope. Required params
 * are validated the same way the HUB does, so partners see real 400s.
 * A later "live" mode should forward only to HUB_BASE_URL + the catalog path,
 * using the signed-in partner's own token from the session — never a
 * user-supplied URL.
 */
export async function POST(req: Request, ctx: RouteContext<"/api/sandbox/[slug]">) {
  const { slug } = await ctx.params;
  const api = getApi(slug);
  if (!api) {
    return Response.json({ SUCCESS_CODE: 404, RESPONSE_MESSAGE: "Олдсонгүй", RESULT: "" }, { status: 404 });
  }

  const input = (await req.json().catch(() => ({}))) as Record<string, string>;
  const missing = api.params
    .filter((p) => p.required && p.type !== "array" && p.type !== "object")
    .filter((p) => !String(input[p.name] ?? "").trim())
    .map((p) => p.name);

  if (missing.length) {
    return Response.json(
      { SUCCESS_CODE: 400, RESPONSE_MESSAGE: `Заавал бөглөх талбар: ${missing.join(", ")}`, RESULT: "" },
      { status: 400 },
    );
  }

  return Response.json(envelope(api.sampleResult));
}
