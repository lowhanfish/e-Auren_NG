/** Galat yang dijawab backend (401/403/409/422/5xx). Bukan kondisi offline. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
