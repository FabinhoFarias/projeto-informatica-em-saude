import openApiDocument from "@/api/openapi-v1.json";

export function GET() {
  return Response.json(openApiDocument, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
  });
}
