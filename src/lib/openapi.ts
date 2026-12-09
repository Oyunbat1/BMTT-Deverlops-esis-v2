/**
 * Builds an OpenAPI 3.0 description of the catalog, so partners can import it
 * into Postman or generate a client. Everything here comes from lib/catalog.
 */
import { APIS, DOMAINS, HUB_BASE_URL, envelope, type Api, type Param } from "./catalog";

type Schema = Record<string, unknown>;

/** Field types guessed from one sample value; real definitions should replace this. */
function schemaOf(value: unknown): Schema {
  if (value === null || value === undefined) return { nullable: true };
  if (Array.isArray(value)) return { type: "array", items: value.length ? schemaOf(value[0]) : {} };
  if (typeof value === "object") {
    return { type: "object", properties: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, schemaOf(v)])) };
  }
  if (typeof value === "number") return { type: Number.isInteger(value) ? "integer" : "number" };
  return { type: typeof value };
}

function paramSchema(p: Param): Schema {
  if (p.type === "array") return { type: "array", items: Array.isArray(p.example) ? schemaOf(p.example[0]) : {} };
  if (p.type === "number" && Number.isInteger(p.example)) return { type: "integer" };
  return { type: p.type };
}

function operation(api: Api) {
  const body = api.params.filter((p) => p.in === "body");
  const required = body.filter((p) => p.required).map((p) => p.name);
  return {
    tags: [DOMAINS.find((d) => d.key === api.domain)?.name ?? api.domain],
    operationId: api.slug.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()),
    summary: api.name,
    description: api.summary,
    "x-api-id": api.id,
    "x-access": api.access,
    parameters: api.params
      .filter((p) => p.in !== "body")
      .map((p) => ({
        name: p.name,
        in: p.in,
        // OpenAPI requires every path parameter to be required
        required: p.in === "path" || p.required,
        description: p.desc,
        schema: paramSchema(p),
        ...(p.example !== undefined && { example: p.example }),
      })),
    ...(body.length && {
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              ...(required.length && { required }),
              properties: Object.fromEntries(
                body.map((p) => [p.name, { ...paramSchema(p), description: p.desc, ...(p.example !== undefined && { example: p.example }) }]),
              ),
            },
          },
        },
      },
    }),
    responses: {
      "200": {
        description: "Амжилттай",
        content: { "application/json": { schema: schemaOf(envelope(api.sampleResult)), example: envelope(api.sampleResult) } },
      },
      "400": { description: "Буруу хүсэлт" },
      "401": { description: "Токен буруу, хугацаа дууссан эсвэл идэвхгүй" },
      "403": { description: "Энэ API-д эрх олгоогүй" },
      "500": { description: "Серверийн алдаа" },
    },
  };
}

/** The whole catalog by default; pass one API to describe just that one. */
export function openApiDocument(apis: Api[] = APIS) {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const api of apis) {
    const path = api.path.replace(/:(\w+)\??/g, "{$1}");
    (paths[path] ??= {})[api.method.toLowerCase()] = operation(api);
  }
  return {
    openapi: "3.0.3",
    info: {
      title: apis.length === 1 ? `ESIS HUB API: ${apis[0].name}` : "ESIS HUB API",
      version: "2.0",
      description: "Жишээ каталогоос үүсгэсэн. Бодит API-ийн тодорхойлолттой тулгаагүй.",
    },
    servers: [{ url: HUB_BASE_URL }],
    security: [{ bearerAuth: [] }],
    components: { securitySchemes: { bearerAuth: { type: "http", scheme: "bearer" } } },
    paths,
  };
}

export function openApiResponse(filename: string, apis?: Api[]) {
  return new Response(JSON.stringify(openApiDocument(apis), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
