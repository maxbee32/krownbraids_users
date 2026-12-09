import { NextResponse } from 'next/server';

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/bservice/api/v1/auth/business/salons/get-all-salons`;

export async function GET() {
  try {
    ;
    ;

    const response = await fetch(BACKEND_URL, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
    });

    ;

    const rawResponse = await response.text();

    ;

    let data: { message?: string; error?: string } | null;

    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = { message: rawResponse };
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          message:
            data?.message ||
            data?.error ||
            'Failed to fetch salons',
        },
        { status: response.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Salons proxy error:");

    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}