import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';
import { getRequiredEnv } from '@/lib/env';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type { AuthenticatedUser, SessionPayload } from '@/types/auth';

// ============================================================================
// Acest fișier centralizează logica de autentificare aplicativă:
//
//   - normalizarea username-ului;
//   - semnarea și verificarea sesiunii;
//   - citirea cookie-urilor;
//   - rezolvarea utilizatorului curent.
//
// Scopul principal este să evităm duplicarea aceleiași logici în toate rutele.
// ============================================================================

export const SESSION_COOKIE_NAME = 'project_manager_session';
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

type CookieReader = {
  get: (name: string) => { value: string } | undefined;
};

// ============================================================================
// Utilitare mici pentru username.
// ============================================================================
export function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

export function isValidUsername(username: string) {
  return /^[a-z0-9._-]{3,32}$/.test(username);
}

// Codificăm payload-ul sesiunii într-un string transportabil prin cookie.
function encodeBase64Url(value: string) {
  return Buffer.from(value, 'utf8').toString('base64url');
}

// Decodificarea pereche pentru payload.
function decodeBase64Url(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8');
}

// Semnarea este făcută cu HMAC SHA-256 și SESSION_SECRET.
function signPayload(payload: string) {
  const secret = getRequiredEnv('SESSION_SECRET');
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

// Creează token-ul de sesiune propriu-zis.
function createSessionToken(payload: SessionPayload) {
  const encodedPayload = encodeBase64Url(JSON.stringify(payload));
  const signature = signPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

// Verifică token-ul și întoarce payload-ul dacă semnătura este validă și token-ul
// nu este expirat.
function verifySessionToken(token: string) {
  try {
    const [encodedPayload, signature] = token.split('.');

    if (!encodedPayload || !signature) {
      return null;
    }

    const expectedSignature = signPayload(encodedPayload);

    if (
      !timingSafeEqual(
        Buffer.from(signature, 'utf8'),
        Buffer.from(expectedSignature, 'utf8'),
      )
    ) {
      return null;
    }

    const payload = JSON.parse(decodeBase64Url(encodedPayload)) as SessionPayload;

    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

// Citește payload-ul sesiunii din orice sursă care știe să expună cookies.get().
function getSessionFromCookieReader(cookieReader: CookieReader) {
  const token = cookieReader.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return verifySessionToken(token);
}

// Rezolvă utilizatorul complet din baza de date pe baza sesiunii.
// ----------------------------------------------------------------------------
// Observă că citim rolul (`role`) din baza de date la fiecare request. Acest
// lucru este util pentru că, dacă promovăm un utilizator la admin, schimbarea
// devine efectivă imediat și nu depindem de un cookie vechi.
async function resolveUserFromSession(session: SessionPayload | null): Promise<AuthenticatedUser | null> {
  if (!session) {
    return null;
  }

  const supabase = getSupabaseAdmin();

  const { data: user } = await supabase
    .from('app_users')
    .select('id, username, display_name, created_at, role')
    .eq('id', session.userId)
    .maybeSingle();

  if (!user) {
    return null;
  }

  return user;
}

// Helper folosit în route handlers.
export async function getCurrentUserFromRequest(request: NextRequest) {
  const session = getSessionFromCookieReader(request.cookies);
  return resolveUserFromSession(session);
}

// Helper folosit în server components.
export async function getCurrentUserFromCookies() {
  const cookieStore = await cookies();
  const session = getSessionFromCookieReader(cookieStore);
  return resolveUserFromSession(session);
}

// Helper folosit când vrei doar informația brută de sesiune.
export async function getSessionFromRequest(request: NextRequest) {
  return getSessionFromCookieReader(request.cookies);
}

// Setează cookie-ul de sesiune pe un răspuns existent.
export function attachSessionCookie(
  response: NextResponse,
  session: {
    userId: string;
    username: string;
    displayName: string | null;
  },
) {
  const payload: SessionPayload = {
    userId: session.userId,
    username: session.username,
    displayName: session.displayName,
    exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
  };

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: createSessionToken(payload),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
}

// Șterge cookie-ul de sesiune.
export function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
