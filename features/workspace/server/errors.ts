export type ServiceErrorCode = "forbidden" | "not_found" | "conflict" | "invalid";

/**
 * Expected failures (permission, missing row, duplicate name). Actions turn
 * these into messages for the form; anything else is logged and shown as a
 * generic error.
 */
export class ServiceError extends Error {
  constructor(
    public readonly code: ServiceErrorCode,
    message: string,
    /** Form field the message belongs to, when there is one. */
    public readonly field?: string,
  ) {
    super(message);
    this.name = "ServiceError";
  }
}

/** Postgres unique_violation (23505), however the driver wraps it. */
export function isUniqueViolation(error: unknown): boolean {
  const e = error as { code?: string; cause?: { code?: string } } | null;
  return e?.code === "23505" || e?.cause?.code === "23505";
}
