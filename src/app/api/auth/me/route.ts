import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';

export const runtime = 'nodejs';

// ============================================================================
// GET /api/auth/me
// ----------------------------------------------------------------------------
// Returnează utilizatorul curent dacă sesiunea este validă.
// În această versiune includem și rolul global (`admin` / `member`).
// ============================================================================
export async function GET(request: NextRequest) {
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({ user: currentUser });
}
