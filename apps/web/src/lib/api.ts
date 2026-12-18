export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  json?: unknown;
  body?: BodyInit | null;
}

/**
 * Browser-side fetch helper for the NestJS API.
 * Uses same-origin `/api/*` paths, which Next.js rewrites to the API server,
 * and sends the httpOnly session cookie on every request.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { json, headers, ...rest } = options;
  const finalHeaders = new Headers(headers);
  let body = options.body;
  if (json !== undefined) {
    finalHeaders.set('Content-Type', 'application/json');
    body = JSON.stringify(json);
  }

  let response: Response;
  try {
    response = await fetch(path, {
      ...rest,
      body,
      headers: finalHeaders,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      0,
      'Unable to reach the AliGadgets API. Make sure the NestJS server is running.'
    );
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`;
    try {
      const data = (await response.json()) as {
        message?: string | string[];
        error?: string;
      };
      if (Array.isArray(data.message)) {
        message = data.message.join(' ');
      } else if (typeof data.message === 'string' && data.message.length > 0) {
        message = data.message;
      } else if (typeof data.error === 'string' && data.error.length > 0) {
        message = data.error;
      }
    } catch {
      // Response had no JSON error body
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}
