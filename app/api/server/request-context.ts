import crypto from "node:crypto";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { z } from "zod";

declare global {
  namespace Express {
    interface Locals {
      requestId?: string;
    }
  }
}

export const requestContext: RequestHandler = (request, response, next) => {
  const supplied = request.header("x-request-id") ?? "";
  const requestId = /^[A-Za-z0-9._:-]{1,100}$/.test(supplied)
    ? supplied
    : crypto.randomUUID();
  response.locals.requestId = requestId;
  request.headers["x-request-id"] = requestId;
  response.setHeader("X-Request-Id", requestId);

  const json = response.json.bind(response);
  response.json = ((body: unknown) => {
    if (
      response.statusCode >= 400 &&
      typeof body === "object" &&
      body !== null &&
      "error" in body
    ) {
      const source = (body as { error: unknown }).error;
      const details =
        typeof source === "object" && source !== null
          ? (source as {
              code?: unknown;
              message?: unknown;
              fields?: unknown[];
            })
          : undefined;
      const message =
        typeof source === "string"
          ? source
          : typeof details?.message === "string"
            ? details.message
            : "A solicitação não pôde ser processada.";
      const code =
        typeof details?.code === "string"
          ? details.code
          : response.statusCode === 400
            ? "BAD_REQUEST"
            : response.statusCode === 401
              ? "UNAUTHENTICATED"
              : response.statusCode === 403
                ? "FORBIDDEN"
                : response.statusCode === 404
                  ? "NOT_FOUND"
                  : response.statusCode === 409
                    ? "CONFLICT"
                    : response.statusCode === 429
                      ? "RATE_LIMITED"
                      : "REQUEST_FAILED";
      return json({
        error: {
          code,
          message,
          request_id: requestId,
          ...(Array.isArray(details?.fields) ? { fields: details.fields } : {}),
        },
      });
    }
    return json(body);
  }) as Response["json"];

  return next();
};

export function validateBody(
  schema: z.ZodType,
  message: string,
): RequestHandler {
  return (request: Request, response: Response, next: NextFunction) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        code: issue.code,
      }));
      return response.status(400).json({
        error: { code: "VALIDATION_ERROR", message, fields },
      });
    }
    request.body = result.data;
    return next();
  };
}

export function apiErrorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
) {
  const status =
    typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: unknown }).status)
      : 500;
  const isClientError = status >= 400 && status < 500;
  const message =
    isClientError && error instanceof Error
      ? error.message
      : "Erro interno ao processar a solicitação.";
  return response.status(isClientError ? status : 500).json({
    error: {
      code: status === 413 ? "PAYLOAD_TOO_LARGE" : "INTERNAL_ERROR",
      message,
    },
  });
}
