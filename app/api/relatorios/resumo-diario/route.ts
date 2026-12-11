import { NextResponse } from "next/server";
import { ApiServerFetchError } from "@/app/api/client";
import { apiServices } from "@/app/api/services";

const allowedParameters = ["data", "cicloId", "aceId"] as const;

/** Adaptador BFF: mantém a chamada do relatório no servidor e a sessão HttpOnly. */
export async function GET(request: Request) {
  const source = new URL(request.url).searchParams;
  const query = new URLSearchParams();
  for (const parameter of allowedParameters) {
    const value = source.get(parameter);
    if (value) query.set(parameter, value);
  }

  try {
    const report = await apiServices.dailyReport(query.toString());
    return NextResponse.json(report, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const status =
      error instanceof ApiServerFetchError
        ? error.status
        : error instanceof Error && error.message.includes("Sessão")
          ? 401
          : 503;
    return NextResponse.json(
      {
        error: {
          code: "DAILY_REPORT_UNAVAILABLE",
          message: "Não foi possível carregar o relatório agora.",
        },
      },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
