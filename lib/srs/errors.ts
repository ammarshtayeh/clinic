/** SRS §11 — unified error codes (frontend / mock API only). */

export type SrsErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "RESOURCE_NOT_FOUND"
  | "APPOINTMENT_SLOT_UNAVAILABLE"
  | "INVALID_PRESCRIPTION"
  | "INSUFFICIENT_STOCK";

export interface SrsErrorBody {
  code: SrsErrorCode;
  message: string;
  details?: Record<string, unknown>;
}

export class SrsError extends Error {
  code: SrsErrorCode;
  status: number;
  details?: Record<string, unknown>;

  constructor(code: SrsErrorCode, message: string, status = 400, details?: Record<string, unknown>) {
    super(message);
    this.name = "SrsError";
    this.code = code;
    this.status = status;
    this.details = details;
  }

  toJSON(): SrsErrorBody {
    return {
      code: this.code,
      message: this.message,
      ...(this.details ? { details: this.details } : {}),
    };
  }
}

export function srsErrorResponse(err: unknown): Response {
  if (err instanceof SrsError) {
    return Response.json(err.toJSON(), { status: err.status });
  }
  const message = err instanceof Error ? err.message : "Unexpected error";
  return Response.json(
    { code: "VALIDATION_ERROR" as SrsErrorCode, message },
    { status: 400 },
  );
}

export function ok<T>(data: T, status = 200) {
  return Response.json({ data }, { status });
}
