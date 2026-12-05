/** SRS §10/§11 — unified error codes (frontend / mock API only). */

export type SrsErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "RESOURCE_NOT_FOUND"
  | "APPOINTMENT_SLOT_UNAVAILABLE"
  | "INVALID_PRESCRIPTION"
  | "INSUFFICIENT_STOCK"
  | "TWO_FACTOR_REQUIRED"
  | "ACCOUNT_LOCKED"
  | "SUBSCRIPTION_INACTIVE"
  | "QUOTA_EXCEEDED"
  | "VISIT_LOCKED"
  | "RESULT_NOT_APPROVED"
  | "DUPLICATE_PATIENT"
  | "INVITATION_EXPIRED"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export interface SrsErrorBody {
  code: SrsErrorCode;
  message: string;
  details?: unknown;
  request_id?: string;
}

export interface SrsErrorEnvelope {
  error: SrsErrorBody;
}

const STATUS_BY_CODE: Partial<Record<SrsErrorCode, number>> = {
  UNAUTHORIZED: 401,
  TWO_FACTOR_REQUIRED: 401,
  FORBIDDEN: 403,
  RESOURCE_NOT_FOUND: 404,
  INVITATION_EXPIRED: 410,
  VALIDATION_ERROR: 422,
  ACCOUNT_LOCKED: 423,
  APPOINTMENT_SLOT_UNAVAILABLE: 409,
  INVALID_PRESCRIPTION: 409,
  INSUFFICIENT_STOCK: 409,
  VISIT_LOCKED: 409,
  RESULT_NOT_APPROVED: 409,
  DUPLICATE_PATIENT: 409,
  SUBSCRIPTION_INACTIVE: 402,
  QUOTA_EXCEEDED: 402,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

export function newRequestId() {
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export class SrsError extends Error {
  code: SrsErrorCode;
  status: number;
  details?: unknown;
  request_id: string;

  constructor(code: SrsErrorCode, message: string, status?: number, details?: unknown) {
    super(message);
    this.name = "SrsError";
    this.code = code;
    this.status = status ?? STATUS_BY_CODE[code] ?? 400;
    this.details = details;
    this.request_id = newRequestId();
  }

  /** Flat shape (v1 compat) */
  toJSON(): SrsErrorBody {
    return {
      code: this.code,
      message: this.message,
      ...(this.details !== undefined ? { details: this.details } : {}),
      request_id: this.request_id,
    };
  }

  /** SRS v2 envelope */
  toEnvelope(): SrsErrorEnvelope {
    return { error: this.toJSON() };
  }
}

/** Dual shape: flat (v1 consumers) + `error` envelope (SRS v2). */
export function srsErrorResponse(err: unknown): Response {
  if (err instanceof SrsError) {
    const flat = err.toJSON();
    return Response.json({ ...flat, error: flat }, { status: err.status });
  }
  const message = err instanceof Error ? err.message : "Unexpected error";
  const flat: SrsErrorBody = {
    code: "INTERNAL_ERROR",
    message,
    request_id: newRequestId(),
  };
  return Response.json({ ...flat, error: flat }, { status: 500 });
}

export function ok<T>(data: T, status = 200) {
  return Response.json({ data }, { status });
}

export const SRS_ERROR_CODES: SrsErrorCode[] = [
  "UNAUTHORIZED",
  "FORBIDDEN",
  "VALIDATION_ERROR",
  "RESOURCE_NOT_FOUND",
  "APPOINTMENT_SLOT_UNAVAILABLE",
  "INVALID_PRESCRIPTION",
  "INSUFFICIENT_STOCK",
  "TWO_FACTOR_REQUIRED",
  "ACCOUNT_LOCKED",
  "SUBSCRIPTION_INACTIVE",
  "QUOTA_EXCEEDED",
  "VISIT_LOCKED",
  "RESULT_NOT_APPROVED",
  "DUPLICATE_PATIENT",
  "INVITATION_EXPIRED",
  "RATE_LIMITED",
  "INTERNAL_ERROR",
];
