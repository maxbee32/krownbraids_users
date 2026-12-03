// // app/api/auth/bookings/with-images/route.ts
// import { NextRequest, NextResponse } from 'next/server';

// const BACKEND_URL =
//   process.env.BOOKING_SERVICE_URL ||
//   'https://75e6-82-36-98-104.ngrok-free.app/bservice';

// export async function POST(req: NextRequest) {
//   try {
//     const auth = req.headers.get('authorization') ?? '';
//     const contentType = req.headers.get('content-type') ?? '';

//     // Read the raw body — do NOT call req.formData() as that would
//     // re-serialize and corrupt the multipart boundaries
//     const body = await req.arrayBuffer();

//     const upstream = await fetch(
//       `${BACKEND_URL}/api/v1/auth/bookings/with-images`,
//       {
//         method: 'POST',
//         headers: {
//           'Content-Type': contentType,
//           'ngrok-skip-browser-warning': 'true',
//           ...(auth ? { Authorization: auth } : {}),
//         },
//         body,
//         cache: 'no-store',
//       }
//     );

//     const respContentType = upstream.headers.get('content-type') ?? '';
//     const data = respContentType.includes('application/json')
//       ? await upstream.json()
//       : { message: await upstream.text() };

//     return NextResponse.json(data, { status: upstream.status });
//   } catch (err) {
//     console.error('[bookings/with-images POST] error:', err);
//     return NextResponse.json(
//       { message: err instanceof Error ? err.message : 'Proxy failed' },
//       { status: 502 }
//     );
//   }
// }



import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.BOOKING_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_BOOKING_DATA',
        message: 'Some booking details or uploaded images are invalid. Please check and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'BOOKING_CREATION_DENIED',
        message: 'You’re not allowed to create this booking.',
      };

    case 404:
      return {
        code: 'RESOURCE_NOT_FOUND',
        message: 'Some booking information could not be found. Please refresh and try again.',
      };

    case 413:
      return {
        code: 'UPLOAD_TOO_LARGE',
        message: 'The uploaded images are too large. Please choose smaller images.',
      };

    case 415:
      return {
        code: 'UNSUPPORTED_FILE_TYPE',
        message: 'One or more uploaded files are not supported.',
      };

    case 422:
      return {
        code: 'BOOKING_VALIDATION_FAILED',
        message: 'Please check your booking details and try again.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please wait a moment and try again.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'SERVICE_UNAVAILABLE',
          message: 'We’re having trouble creating your booking. Please try again shortly.',
        };
      }

      return {
        code: 'BOOKING_CREATION_FAILED',
        message: 'We couldn’t create your booking. Please try again.',
      };
  }
}

export async function POST(req: NextRequest) {
  try {
    // Validate authentication
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to create a booking.',
        },
        { status: 401 }
      );
    }

    // Validate multipart content type
    const contentType = req.headers.get('content-type') ?? '';

    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_CONTENT_TYPE',
          message: 'The uploaded booking information has an invalid format.',
        },
        { status: 400 }
      );
    }

    // Preserve the original multipart body and boundary.
    // Do not use req.formData() here.
    const body = await req.arrayBuffer();

    if (body.byteLength === 0) {
      return NextResponse.json(
        {
          success: false,
          code: 'EMPTY_REQUEST_BODY',
          message: 'Please provide your booking details and required images.',
        },
        { status: 400 }
      );
    }

    // Forward request to backend
    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/bookings/with-images`,
      {
        method: 'POST',
        headers: {
          'Content-Type': contentType,
          'ngrok-skip-browser-warning': 'true',
          Authorization: auth,
          Accept: 'application/json',
        },
        body,
        cache: 'no-store',
        signal: AbortSignal.timeout(30000),
      }
    );

    const responseText = await upstream.text();
    const respContentType = upstream.headers.get('content-type') ?? '';

    let backendData: unknown = null;

    // Safely parse JSON response
    if (
      responseText.length > 0 &&
      respContentType.includes('application/json')
    ) {
      try {
        backendData = JSON.parse(responseText);
      } catch {
        console.error('[bookings/with-images] Invalid backend JSON', {
          status: upstream.status,
        });

        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_BACKEND_RESPONSE',
            message: 'We couldn’t process your booking right now. Please try again.',
          },
          { status: 502 }
        );
      }
    }

    // Handle backend errors
    if (!upstream.ok) {
      const friendlyError = getFriendlyError(upstream.status);

      console.error('[bookings/with-images] Backend request failed', {
        status: upstream.status,
        contentType: respContentType,
      });

      return NextResponse.json(
        {
          success: false,
          ...friendlyError,
        },
        { status: upstream.status }
      );
    }

    // Reject unexpected non-JSON responses
    if (
      responseText.length > 0 &&
      !respContentType.includes('application/json')
    ) {
      console.error('[bookings/with-images] Unexpected backend response', {
        status: upstream.status,
        contentType: respContentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_BACKEND_RESPONSE',
          message: 'We couldn’t complete your booking. Please try again.',
        },
        { status: 502 }
      );
    }

    // Return successful backend response
    return NextResponse.json(
      backendData ?? { success: true },
      { status: upstream.status }
    );
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[bookings/with-images] Proxy failed', {
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout ? 'REQUEST_TIMEOUT' : 'SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Your booking is taking longer than expected to process. Please try again.'
          : 'We’re unable to process your booking right now. Please try again shortly.',
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
