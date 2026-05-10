import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PIN = process.env.AUTH_PIN ?? '2569';
const COOKIE_NAME = 'pir_auth';
const THIRTY_DAYS = 60 * 60 * 24 * 30;

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { pin } = body as { pin?: string };

  if (pin !== PIN) {
    return NextResponse.json({ error: 'Incorrect PIN' }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(COOKIE_NAME, 'authenticated', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: THIRTY_DAYS,
    path: '/',
  });

  return response;
}
