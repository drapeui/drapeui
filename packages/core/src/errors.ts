export type DrapeErrorCode =
  "SOURCE_INVALID" | "SOURCE_NOT_FOUND" | "SOURCE_TOO_LARGE" | "FETCH_FAILED" | "PARSE_FAILED";

/** An error with a stable code and a message that tells the user what to do next. */
export class DrapeError extends Error {
  readonly code: DrapeErrorCode;

  constructor(code: DrapeErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "DrapeError";
    this.code = code;
  }
}
