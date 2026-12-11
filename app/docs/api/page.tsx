import openApiDocument from "@/api/openapi-v1.json";
import OpenApiExplorer from "./openapi-explorer";

export default function ApiDocumentationPage() {
  return (
    <OpenApiExplorer
      document={
        openApiDocument as Parameters<typeof OpenApiExplorer>[0]["document"]
      }
    />
  );
}
