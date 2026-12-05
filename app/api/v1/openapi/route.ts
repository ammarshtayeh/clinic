import { ok } from "@/lib/srs/errors";

/** SRS §10 — lightweight OpenAPI-style catalog for mock /api/v1 (no Django/Swagger server). */
export async function GET() {
  return ok({
    openapi: "3.0.3",
    info: {
      title: "NEXCLIN Mock API",
      version: "1.0.0",
      description:
        "Frontend-only mock of SRS /api/v1. Persists via browser mock seed on server snapshot — no Postgres/Supabase/Redis/Celery.",
    },
    servers: [{ url: "/api/v1" }],
    paths: {
      "/auth/me": { get: { summary: "Current mock session profile" } },
      "/organizations": { get: { summary: "List organizations (clinics)" } },
      "/organizations/{id}": { get: { summary: "Get organization" } },
      "/organizations/{id}/members": { get: { summary: "List organization members" } },
      "/appointments": {
        get: { summary: "List appointments" },
        post: { summary: "Create appointment (rejects double booking)" },
      },
      "/appointments/{id}/confirm": { post: { summary: "Confirm appointment" } },
      "/appointments/{id}/cancel": { post: { summary: "Cancel appointment" } },
      "/patients/{id}/medical-record": { get: { summary: "Patient medical record summary" } },
      "/prescriptions": { get: { summary: "List prescriptions" } },
      "/lab/orders": { get: { summary: "List lab orders (mock)" } },
      "/lab/samples": { get: { summary: "List lab samples (mock)" } },
      "/lab/results": { get: { summary: "List lab results (approved only unless ?all=1)" } },
      "/lab/results/{id}/approve": { post: { summary: "Approve lab result" } },
      "/pharmacy/medicines": { get: { summary: "List medicines" } },
      "/pharmacy/inventory": { get: { summary: "Inventory snapshot" } },
      "/pharmacy/prescriptions/{id}/dispense": { post: { summary: "Dispense (stock check)" } },
      "/audit-logs": { get: { summary: "Mock audit log" } },
      "/openapi": { get: { summary: "This document" } },
    },
    components: {
      schemas: {
        Error: {
          type: "object",
          properties: {
            code: {
              type: "string",
              enum: [
                "UNAUTHORIZED",
                "FORBIDDEN",
                "VALIDATION_ERROR",
                "RESOURCE_NOT_FOUND",
                "APPOINTMENT_SLOT_UNAVAILABLE",
                "INVALID_PRESCRIPTION",
                "INSUFFICIENT_STOCK",
              ],
            },
            message: { type: "string" },
          },
        },
      },
    },
  });
}
