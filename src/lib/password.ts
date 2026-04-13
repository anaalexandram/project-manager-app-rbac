import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// ============================================================================
// Acest fișier conține tot ce ține de parole:
//   - validare minimă;
//   - hashing;
//   - verificare.
// ----------------------------------------------------------------------------
// Nu folosim biblioteci externe pentru a păstra proiectul foarte simplu.
// Pentru demo și învățare, `node:crypto` este suficient și modern.
// ============================================================================

const PASSWORD_HASH_PREFIX = 'scrypt';
const HASH_KEY_LENGTH = 64;

// Validare minimală, dar clară, pentru parola introdusă de utilizator.
export function validatePassword(password: string) {
  if (password.length < 8) {
    return 'Parola trebuie să aibă cel puțin 8 caractere.';
  }

  return null;
}

// Creează hash-ul parolei într-un format simplu și explicit:
//   scrypt$<salt>$<hash>
export function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, HASH_KEY_LENGTH);

  return `${PASSWORD_HASH_PREFIX}$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

// Verifică parola introdusă față de hash-ul stocat în baza de date.
export function verifyPassword(password: string, storedHash: string) {
  try {
    const [prefix, saltBase64, hashBase64] = storedHash.split('$');

    if (prefix !== PASSWORD_HASH_PREFIX || !saltBase64 || !hashBase64) {
      return false;
    }

    const salt = Buffer.from(saltBase64, 'base64url');
    const expectedHash = Buffer.from(hashBase64, 'base64url');
    const actualHash = scryptSync(password, salt, expectedHash.length);

    // timingSafeEqual reduce riscul de comparații vulnerabile la timing attacks.
    return timingSafeEqual(expectedHash, actualHash);
  } catch {
    return false;
  }
}
