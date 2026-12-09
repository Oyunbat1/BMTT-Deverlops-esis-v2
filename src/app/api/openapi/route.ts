import { openApiResponse } from "@/lib/openapi";

export function GET() {
  return openApiResponse("esis-openapi.json");
}
