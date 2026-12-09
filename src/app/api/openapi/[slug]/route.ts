import { getApi } from "@/lib/catalog";
import { openApiResponse } from "@/lib/openapi";

export async function GET(_req: Request, ctx: RouteContext<"/api/openapi/[slug]">) {
  const { slug } = await ctx.params;
  const api = getApi(slug);
  if (!api) return new Response("Олдсонгүй", { status: 404 });
  // api.slug, not the request's, goes into the header
  return openApiResponse(`esis-openapi-${api.slug}.json`, [api]);
}
