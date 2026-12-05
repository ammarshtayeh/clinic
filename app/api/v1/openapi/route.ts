import { ok, SRS_ERROR_CODES } from "@/lib/srs/errors";

/** SRS §9–10 — lightweight OpenAPI-style catalog for mock /api/v1 (no Django/Swagger server). */
export async function GET() {
  return ok({
    openapi: "3.0.3",
    info: {
      title: "NEXCLIN Mock API",
      version: "2.0.0",
      description:
        "Frontend-only mock of SRS v2 /api/v1. Persists via browser mock seed — no Postgres/Supabase/Redis/Celery.",
    },
    servers: [{ url: "/api/v1" }],
    paths: {
      "/auth/me": { get: { summary: "Session + memberships + Workspace Config (FR-WS)" } },
      "/auth/workspace": { post: { summary: "Switch active workspace membership" } },
      "/organizations": { get: { summary: "List organizations (clinics)" } },
      "/organizations/{id}": { get: { summary: "Get organization" } },
      "/organizations/{id}/members": { get: { summary: "List organization members" } },
      "/appointments": {
        get: { summary: "List appointments" },
        post: { summary: "Create appointment (rejects double booking)" },
      },
      "/appointments/{id}/confirm": { post: { summary: "Confirm appointment" } },
      "/appointments/{id}/cancel": { post: { summary: "Cancel appointment" } },
      "/appointments/{id}/check-in": { post: { summary: "Check in appointment" } },
      "/appointments/{id}/reschedule": { post: { summary: "Reschedule appointment" } },
      "/medical-visits": { get: { summary: "List medical visits (mock)" }, post: { summary: "Open visit" } },
      "/medical-visits/{id}/sign": { post: { summary: "Sign/lock visit" } },
      "/medical-visits/{id}/addenda": { post: { summary: "Add visit addendum" } },
      "/patients/{id}/medical-record": { get: { summary: "Patient medical record summary" } },
      "/prescriptions": { get: { summary: "List prescriptions" } },
      "/lab/orders": { get: { summary: "List lab orders (mock)" } },
      "/lab/samples": { get: { summary: "List lab samples (mock)" } },
      "/lab/results": { get: { summary: "List lab results (approved only unless ?all=1)" } },
      "/lab/results/{id}/approve": { post: { summary: "Approve lab result (four-eyes)" } },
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
            code: { type: "string", enum: SRS_ERROR_CODES },
            message: { type: "string" },
            details: {},
            request_id: { type: "string" },
          },
        },
        ErrorEnvelope: {
          type: "object",
          properties: {
            error: { $ref: "#/components/schemas/Error" },
          },
        },
      },
    },
  });
}
