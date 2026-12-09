import { taskProof, verifyTaskProof } from "../taskProof";

import { NextRequest, NextResponse } from 'next/server';

const YOUCAM_BASE_URL = 'https://yce-api-01.makeupar.com';
const API_KEY = process.env.YOUCAM_API_KEY;

function errorResponse(
  message: string,
  status: number,
  code: string
) {
  return NextResponse.json(
    {
      success: false,
      code,
      message,
    },
    {
      status,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}

export async function GET(req: NextRequest) {
  const taskId = req.nextUrl.searchParams.get('taskId')?.trim();

  if (!taskId) {
    return errorResponse(
      'A task ID is required.',
      400,
      'MISSING_TASK_ID'
    );
  }

  // Prevent malformed or excessively long task IDs.
  if (
    taskId.length > 255 ||
    !/^[a-zA-Z0-9_-]+$/.test(taskId)
  ) {
    return errorResponse(
      'The supplied task ID is invalid.',
      400,
      'INVALID_TASK_ID'
    );
  }

  if (!API_KEY?.trim() || !process.env.TRY_ON_RECORD_TOKEN?.trim()) {
    console.error("[youcam-status] YOUCAM_API_KEY is not configured");

    return errorResponse(
      'The hair styling service is temporarily unavailable.',
      503,
      'SERVICE_CONFIGURATION_ERROR'
    );
  }

  const auth = req.headers.get("authorization") ?? "";
  if (!verifyTaskProof(req.headers.get("x-try-on-task-proof"), taskId, auth)) {
    return errorResponse("Not authorized for this task.", 403, "TASK_ACCESS_DENIED");
  }

  try {
    const res = await fetch(
      `${YOUCAM_BASE_URL}/s2s/v2.1/task/hair-transfer/${encodeURIComponent(taskId)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      }
    );

    const text = await res.text();
    const contentType = res.headers.get('content-type') ?? '';

    // Detect unexpected HTML responses.
    if (
      contentType.includes('text/html') ||
      text.trimStart().toLowerCase().startsWith('<!doctype html') ||
      text.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error("[youcam-status] Provider returned HTML");

      return errorResponse(
        'The hair styling service returned an unexpected response.',
        502,
        'INVALID_PROVIDER_RESPONSE'
      );
    }

    let data: unknown;

    try {
      data = JSON.parse(text);
    } catch {
      console.error("[youcam-status] Provider returned invalid JSON");

      return errorResponse(
        'Unable to read the hair styling service response.',
        502,
        'INVALID_PROVIDER_RESPONSE'
      );
    }

    if (!res.ok) {
      console.error("[youcam-status] Provider request failed");

      const status =
        res.status === 401 || res.status === 403
          ? 502
          : res.status === 404
            ? 404
            : res.status === 429
              ? 429
              : res.status >= 500
                ? 503
                : 502;

      return errorResponse(
        res.status === 404
          ? 'The hair styling task could not be found.'
          : res.status === 429
            ? 'Too many status requests. Please wait before trying again.'
            : 'Unable to check the hair styling task right now.',
        status,
        res.status === 404
          ? 'TASK_NOT_FOUND'
          : res.status === 429
            ? 'RATE_LIMITED'
            : 'PROVIDER_REQUEST_FAILED'
      );
    }

    if (
      !data ||
      typeof data !== 'object' ||
      !('data' in data) ||
      !data.data ||
      typeof data.data !== 'object'
    ) {
      return errorResponse(
        'The hair styling service returned an invalid task response.',
        502,
        'INVALID_TASK_RESPONSE'
      );
    }

    const taskData = data.data;

    if (
      !('task_status' in taskData) ||
      typeof taskData.task_status !== 'string'
    ) {
      return errorResponse(
        'The task status could not be determined.',
        502,
        'INVALID_TASK_STATUS'
      );
    }

    const status = taskData.task_status;

    if (status === 'success') {
      const results =
        'results' in taskData ? taskData.results : null;

      const resultUrl =
        results &&
        typeof results === 'object' &&
        'url' in results &&
        typeof results.url === 'string'
          ? results.url
          : null;

      if (!resultUrl) {
        return errorResponse(
          'The task completed, but no result image was returned.',
          502,
          'MISSING_RESULT_URL'
        );
      }

      // Only accept HTTPS result URLs.
      let parsedUrl: URL;

      try {
        parsedUrl = new URL(resultUrl);
      } catch {
        return errorResponse(
          'The provider returned an invalid result URL.',
          502,
          'INVALID_RESULT_URL'
        );
      }

      if (parsedUrl.protocol !== 'https:') {
        return errorResponse(
          'The provider returned an invalid result URL.',
          502,
          'INVALID_RESULT_URL'
        );
      }

      return NextResponse.json(
        {
          status: 'success',
          resultUrl: parsedUrl.toString(),
          recordProof: taskProof(taskId, auth, parsedUrl.toString()),
        },
        {
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    if (status === 'error') {
      const providerMessage =
        'error_message' in taskData &&
        typeof taskData.error_message === 'string'
          ? taskData.error_message
          : '';

      console.error("[youcam-status] Hair transfer task failed");

      return NextResponse.json(
        {
          status: 'error',
          message: providerMessage
            ? 'Hair transfer generation failed. Please try again.'
            : 'Hair transfer generation could not be completed.',
        },
        {
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    // Pending or running.
    return NextResponse.json(
      {
        status: 'processing',
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.name === 'AbortError');

    console.error("[youcam-status] Request failed");

    return errorResponse(
      isTimeout
        ? 'Checking your hairstyle result is taking longer than expected.'
        : 'Unable to check your hairstyle result right now.',
      isTimeout ? 504 : 502,
      isTimeout ? 'PROVIDER_TIMEOUT' : 'PROVIDER_CONNECTION_ERROR'
    );
  }
}
