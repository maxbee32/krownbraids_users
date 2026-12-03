
import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';

const YOUCAM_BASE_URL = 'https://yce-api-01.makeupar.com';

const PAYMENT_SERVICE_URL = (
  process.env.PAYMENT_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/pservice'
).replace(/\/+$/, '');

const API_KEY = process.env.YOUCAM_API_KEY;

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const STYLE_MAP: Record<string, string> = {
  '999': 'style-1.jpg',
  '1000': 'style-5.jpg',
  '1001': 'style-11.jpg',
  '1002': 'style-12.jpg',
};

class RouteError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string
  ) {
    super(message);
    this.name = 'RouteError';
  }
}

function errorResponse(
  message: string,
  status: number,
  code?: string
) {
  return NextResponse.json(
    {
      error: message,
      ...(code ? { code } : {}),
    },
    {
      status,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

async function parseJsonResponse(
  response: Response
): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? '';
  const text = await response.text();

  if (
    contentType.includes('text/html') ||
    text.trimStart().toLowerCase().startsWith('<!doctype html') ||
    text.trimStart().toLowerCase().startsWith('<html')
  ) {
    throw new RouteError(
      'The external service returned an unexpected response.',
      502,
      'INVALID_PROVIDER_RESPONSE'
    );
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new RouteError(
      'Unable to read the external service response.',
      502,
      'INVALID_PROVIDER_RESPONSE'
    );
  }
}

function getYouCamErrorStatus(status: number): number {
  if (status === 429) return 429;
  if (status === 400 || status === 422) return 422;
  if (status === 404) return 502;
  if (status >= 500) return 503;

  return 502;
}

async function uploadFileToYouCam(
  fileBuffer: ArrayBuffer,
  fileName: string,
  mimeType: string
): Promise<string> {
  if (!API_KEY) {
    throw new RouteError(
      'The hair styling service is not configured.',
      503,
      'SERVICE_CONFIGURATION_ERROR'
    );
  }

  // 1. Register the file with YouCam.
  const registerRes = await fetch(
    `${YOUCAM_BASE_URL}/s2s/v2.0/file`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        files: [
          {
            content_type: mimeType,
            file_name: fileName,
            file_size: fileBuffer.byteLength,
          },
        ],
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    }
  );

  const registerData = await parseJsonResponse(registerRes);

  if (!registerRes.ok) {
    console.error('[youcam-upload] File registration failed', {
      status: registerRes.status,
    });

    throw new RouteError(
      'Unable to prepare your image for processing.',
      getYouCamErrorStatus(registerRes.status),
      'FILE_REGISTRATION_FAILED'
    );
  }

  if (!isRecord(registerData) || !isRecord(registerData.data)) {
    throw new RouteError(
      'The image service returned an invalid response.',
      502,
      'INVALID_FILE_RESPONSE'
    );
  }

  const files = registerData.data.files;

  if (!Array.isArray(files) || !isRecord(files[0])) {
    throw new RouteError(
      'The image service did not provide an upload destination.',
      502,
      'MISSING_UPLOAD_DESTINATION'
    );
  }

  const fileEntry = files[0];
  const fileId = fileEntry.file_id;
  const requests = fileEntry.requests;

  if (
    typeof fileId !== 'string' ||
    !Array.isArray(requests) ||
    !isRecord(requests[0])
  ) {
    throw new RouteError(
      'The image service returned incomplete upload information.',
      502,
      'INVALID_UPLOAD_INFORMATION'
    );
  }

  const uploadRequest = requests[0];
  const uploadUrl = uploadRequest.url;
  const rawHeaders = uploadRequest.headers;

  if (typeof uploadUrl !== 'string') {
    throw new RouteError(
      'The image service did not provide a valid upload destination.',
      502,
      'INVALID_UPLOAD_URL'
    );
  }

  let parsedUploadUrl: URL;

  try {
    parsedUploadUrl = new URL(uploadUrl);
  } catch {
    throw new RouteError(
      'The image service returned an invalid upload destination.',
      502,
      'INVALID_UPLOAD_URL'
    );
  }

  if (parsedUploadUrl.protocol !== 'https:') {
    throw new RouteError(
      'The image service returned an insecure upload destination.',
      502,
      'INVALID_UPLOAD_URL'
    );
  }

  const uploadHeaders = new Headers();

  if (isRecord(rawHeaders)) {
    for (const [key, value] of Object.entries(rawHeaders)) {
      if (typeof value === 'string') {
        uploadHeaders.set(key, value);
      }
    }
  }

  // 2. Upload the actual image bytes using the signed upload URL.
  const uploadRes = await fetch(parsedUploadUrl.toString(), {
    method: 'PUT',
    headers: uploadHeaders,
    body: new Uint8Array(fileBuffer),
    cache: 'no-store',
    signal: AbortSignal.timeout(30000),
  });

  if (!uploadRes.ok) {
    console.error('[youcam-upload] File byte upload failed', {
      status: uploadRes.status,
    });

    throw new RouteError(
      'Unable to upload your image. Please try again.',
      502,
      'FILE_UPLOAD_FAILED'
    );
  }

  return fileId;
}

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate the user.
    const auth = req.headers.get('authorization') ?? '';
    const token = auth.startsWith('Bearer ')
      ? auth.slice(7).trim()
      : '';

    if (!token) {
      return errorResponse(
        'Please log in to use the hairstyle try-on feature.',
        401,
        'UNAUTHORIZED'
      );
    }

    // 2. Check required configuration before processing.
    if (!API_KEY?.trim()) {
      console.error('[try-on] YOUCAM_API_KEY is not configured');

      return errorResponse(
        'The hairstyle service is temporarily unavailable.',
        503,
        'SERVICE_CONFIGURATION_ERROR'
      );
    }

    // 3. Validate the form before consuming credits.
    let formData: FormData;

    try {
      formData = await req.formData();
    } catch {
      return errorResponse(
        'Please provide a valid image upload.',
        400,
        'INVALID_FORM_DATA'
      );
    }

    const userPhoto = formData.get('userPhoto');
    const styleId = formData.get('styleId');

    if (!(userPhoto instanceof File) || userPhoto.size === 0) {
      return errorResponse(
        'Please upload your photo.',
        400,
        'MISSING_USER_PHOTO'
      );
    }

    if (typeof styleId !== 'string' || !styleId.trim()) {
      return errorResponse(
        'Please select a hairstyle.',
        400,
        'MISSING_STYLE_ID'
      );
    }

    if (!STYLE_MAP[styleId]) {
      return errorResponse(
        'The selected hairstyle is not available.',
        400,
        'INVALID_STYLE'
      );
    }

    if (!ALLOWED_MIME_TYPES.has(userPhoto.type)) {
      return errorResponse(
        'Please upload a JPEG, PNG or WebP image.',
        415,
        'UNSUPPORTED_IMAGE_TYPE'
      );
    }

    if (userPhoto.size > MAX_FILE_SIZE) {
      return errorResponse(
        'Your image must be 10 MB or smaller.',
        413,
        'IMAGE_TOO_LARGE'
      );
    }

    // 4. Load the trusted local hairstyle reference.
    const styleFileName = STYLE_MAP[styleId];
    const styleImagePath = path.join(
      process.cwd(),
      'public',
      'assets',
      'img',
      styleFileName
    );

    let styleBuffer: Buffer;

    try {
      styleBuffer = await readFile(styleImagePath);
    } catch {
      console.error('[try-on] Hairstyle reference image is missing', {
        styleId,
      });

      return errorResponse(
        'The selected hairstyle image is temporarily unavailable.',
        503,
        'STYLE_IMAGE_UNAVAILABLE'
      );
    }

    // 5. Consume a credit.
    // The payment service must derive the user from the JWT.
    let remainingCredits: number | undefined;

    const creditRes = await fetch(
      `${PAYMENT_SERVICE_URL}/api/v1/auth/try-on/consume-credit`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      }
    );

    const creditData = await parseJsonResponse(creditRes);

    if (creditRes.status === 429) {
      const message =
        isRecord(creditData) &&
        typeof creditData.error === 'string'
          ? creditData.error
          : 'Your daily try-on limit has been reached. Please try again tomorrow.';

      return NextResponse.json(
        {
          error: message,
          remainingCredits: 0,
        },
        {
          status: 429,
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    if (creditRes.status === 401 || creditRes.status === 403) {
      return errorResponse(
        'Your session has expired. Please log in again.',
        creditRes.status,
        'AUTHENTICATION_FAILED'
      );
    }

    if (!creditRes.ok) {
      console.error('[try-on] Credit service rejected the request', {
        status: creditRes.status,
      });

      return errorResponse(
        'Could not verify your credits. Please try again.',
        creditRes.status >= 500 ? 503 : 502,
        'CREDIT_CHECK_FAILED'
      );
    }

    if (isRecord(creditData) && typeof creditData.remaining === 'number') {
      remainingCredits = creditData.remaining;
    }

    // 6. Upload the user's photo to YouCam.
    const userBuffer = await userPhoto.arrayBuffer();

    const srcFileId = await uploadFileToYouCam(
      userBuffer,
      `selfie.${userPhoto.type === 'image/png'
        ? 'png'
        : userPhoto.type === 'image/webp'
          ? 'webp'
          : 'jpg'}`,
      userPhoto.type
    );

    // 7. Upload the selected hairstyle reference.
    const refFileId = await uploadFileToYouCam(
      styleBuffer.buffer.slice(
        styleBuffer.byteOffset,
        styleBuffer.byteOffset + styleBuffer.byteLength
      ),
      styleFileName,
      'image/jpeg'
    );

    // 8. Start the Hair Transfer task.
    const taskRes = await fetch(
      `${YOUCAM_BASE_URL}/s2s/v2.1/task/hair-transfer`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          src_file_id: srcFileId,
          ref_file_id: refFileId,
          style: 'customize',
          hair_color: 'src',
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(30000),
      }
    );

    const taskData = await parseJsonResponse(taskRes);

    if (!taskRes.ok) {
      console.error('[try-on] YouCam task creation failed', {
        status: taskRes.status,
      });

      throw new RouteError(
        'Unable to start hairstyle generation. Please try again.',
        getYouCamErrorStatus(taskRes.status),
        'TASK_CREATION_FAILED'
      );
    }

    if (
      !isRecord(taskData) ||
      !isRecord(taskData.data) ||
      typeof taskData.data.task_id !== 'string' ||
      !taskData.data.task_id.trim()
    ) {
      throw new RouteError(
        'The hairstyle service did not return a valid task ID.',
        502,
        'INVALID_TASK_RESPONSE'
      );
    }

    // 9. Return the task ID and remaining credits.
    return NextResponse.json(
      {
        taskId: taskData.data.task_id,
        remainingCredits,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error: unknown) {
    if (error instanceof RouteError) {
      console.error('[try-on] Request failed', {
        code: error.code,
        status: error.status,
      });

      return errorResponse(
        error.message,
        error.status,
        error.code
      );
    }

    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.name === 'AbortError');

    console.error('[try-on] Unexpected request failure', {
      type: isTimeout ? 'timeout' : 'external_service_error',
    });

    return errorResponse(
      isTimeout
        ? 'The hairstyle service is taking longer than expected. Please check your try-on history before trying again.'
        : 'Unable to process your hairstyle request right now. Please try again later.',
      isTimeout ? 504 : 502,
      isTimeout ? 'REQUEST_TIMEOUT' : 'PROCESSING_FAILED'
    );
  }
}
