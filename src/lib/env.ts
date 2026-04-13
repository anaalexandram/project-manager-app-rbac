// ============================================================================
// Helper simplu pentru citirea unei variabile de mediu obligatorii.
// ----------------------------------------------------------------------------
// Centralizăm logica aici pentru a evita duplicarea în toate endpoint-urile și
// utilitarele infrastructurale.
// ============================================================================
export function getRequiredEnv(name: string): string {
  const value = process.env[name];

  // Dacă variabila lipsește, aruncăm o eroare explicită și ușor de diagnosticat.
  if (!value) {
    throw new Error(
      `Lipsește variabila de mediu ${name}. Verifică fișierul .env.local sau variabilele din Vercel.`,
    );
  }

  return value;
}
