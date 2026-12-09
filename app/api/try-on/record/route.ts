import { verifyTaskProof } from "../taskProof";

import { NextRequest, NextResponse } from 'next/server';

const PAYMENT_URL = process.env.BACKEND_URL ? `${process.env.BACKEND_URL.replace(/\/+$/, "")}/pservice` : undefined;

const INTERNAL_TOKEN = process.env.TRY_ON_RECORD_TOKEN;

const BACKEND_URL = `${PAYMENT_URL}/api/v1/auth/try-on/record`;

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_RECORD_REQUEST',
        message: 'The try-on information is invalid. Please check your details.',
      };

    case 401:
      return {
        code: 'UNAUTHENTICATED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'RECORD_ACCESS_DENIED',
        message: 'You are not authorized to record this try-on activity.',
      };

    case 404:
      return {
        code: 'PURCHASE_NOT_FOUND',
        message: 'The associated purchase could not be found.',
      };

    case 409:
      return {
        code: 'RECORD_CONFLICT',
        message: 'This try-on activity has already been recorded or conflicts with an existing record.',
      };

    case 422:
      return {
        code: 'RECORD_VALIDATION_FAILED',
        message: 'The try-on information could not be processed.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please wait a moment and try again.',
      };

    case 502:
    case 503:
    case 504:
      return {
        code: 'PAYMENT_SERVICE_UNAVAILABLE',
        message: 'The try-on service is temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'TRY_ON_RECORD_FAILED',
          message: 'We couldn’t record your try-on activity right now.',
        };
      }

      return {
        code: 'TRY_ON_RECORD_FAILED',
        message: 'Unable to record your try-on activity. Please try again.',
      };
  }
}

export async function POST(req: NextRequest) {
  try {
    // Require authentication.
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ') || !auth.slice(7).trim()) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHENTICATED',
          message: 'Please sign in to continue.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Ensure the internal service token is configured.
    if (!PAYMENT_URL || !INTERNAL_TOKEN?.trim()) {
      console.error("[try-on-record] Try-on recording is not configured");

      return NextResponse.json(
        {
          success: false,
          code: 'SERVICE_CONFIGURATION_ERROR',
          message: 'The try-on service is temporarily unavailable.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Parse request body.
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Invalid try-on request. Please try again.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Invalid try-on information.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const { youcamTaskId, resultUrl, recordProof } = body as Record<string, unknown>;
    if (typeof youcamTaskId !== "string" || typeof resultUrl !== "string"
        || !verifyTaskProof(recordProof, youcamTaskId, auth, resultUrl)) {
      return NextResponse.json({ message: "Not authorized for this result" }, { status: 403 });
    }

    const upstream = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Try-On-Record-Token': INTERNAL_TOKEN,
        Authorization: auth,
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({ youcamTaskId, resultUrl }),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const text = await upstream.text();
    const contentType = upstream.headers.get('content-type') || '';

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      text.trimStart().toLowerCase().startsWith('<!doctype html') ||
      text.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error("[try-on-record] Backend returned HTML");

      return NextResponse.json(
        {
          success: false,
          code: 'PAYMENT_SERVICE_UNAVAILABLE',
          message: 'The try-on service is temporarily unavailable. Please try again shortly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle empty responses.
    if (!text.trim()) {
      if (!upstream.ok) {
        return NextResponse.json(
          {
            success: false,
            ...getFriendlyError(upstream.status),
          },
          {
            status: upstream.status,
            headers: { 'Cache-Control': 'no-store' },
          }
        );
      }

      return NextResponse.json(
        { ok: true },
        {
          status: upstream.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response.
    if (!contentType.includes('json')) {
      console.error("[try-on-record] Unexpected content type");

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_RECORD_RESPONSE',
          message: 'We couldn’t process the try-on response. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    let data: unknown;

    try {
      data = JSON.parse(text);
    } catch {
      console.error("[try-on-record] Invalid JSON response");

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_RECORD_RESPONSE',
          message: 'We couldn’t process the try-on response. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (!upstream.ok) {
      console.error("[try-on-record] Backend request failed");

      return NextResponse.json(
        {
          success: false,
          ...getFriendlyError(upstream.status),
        },
        {
          status: upstream.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Preserve the successful backend response.
    return NextResponse.json(data, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error("[try-on-record] Proxy error");

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'TRY_ON_RECORD_TIMEOUT'
          : 'PAYMENT_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Recording your try-on activity is taking longer than expected. Please check its status before trying again.'
          : 'We’re unable to record your try-on activity right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
