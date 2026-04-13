import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth';

export const runtime = 'nodejs';

// ============================================================================
// POST /api/auth/logout
// ----------------------------------------------------------------------------
// Logout-ul este extrem de simplu în acest proiect:
//   - backend-ul trimite înapoi un cookie gol cu maxAge 0;
//   - browserul șterge sesiunea locală.
// ============================================================================
export async function POST() {
  const response = NextResponse.json({ success: true });
  clearSessionCookie(response);
  return response;
}
