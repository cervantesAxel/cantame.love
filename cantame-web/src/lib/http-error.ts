import type { ApiErrorBody } from "@/types/api";

export class HttpError extends Error {
  readonly status: number;
  /** Server messages as sent (English). Use describeError() to show something to a person. */
  readonly messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages[0] ?? `HTTP ${status}`);
    this.name = "HttpError";
    this.status = status;
    this.messages = messages;
  }

  static async fromResponse(response: Pick<Response, "status" | "text">): Promise<HttpError> {
    const text = await response.text().catch(() => "");
    return new HttpError(response.status, parseMessages(text));
  }
}

/** The request never produced a response: offline, DNS, the server is down */
export class NetworkError extends Error {
  constructor() {
    super("Network request failed");
    this.name = "NetworkError";
  }
}

function parseMessages(text: string): string[] {
  try {
    const body = JSON.parse(text) as Partial<ApiErrorBody>;
    if (Array.isArray(body.message)) return body.message.filter((m) => typeof m === "string");
    if (typeof body.message === "string") return [body.message];
  } catch {
    // not JSON (a proxy error page, for example)
  }
  return [];
}

export function isHttpError(error: unknown): error is HttpError {
  return error instanceof HttpError;
}

export function isUnauthorized(error: unknown): boolean {
  return isHttpError(error) && error.status === 401;
}
