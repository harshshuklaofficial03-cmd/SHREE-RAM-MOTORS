import crypto from 'crypto';
import { UserRole } from '@/lib/db/models/user.model';

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  exp: number; // UNIX timestamp (seconds)
}

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET environment variable must be set in production');
    }
    // Development fallback
    return 'shree_ram_motors_dev_insecure_auth_secret_minimum_32_chars';
  }
  return secret;
}

/**
 * Sign session payload into a tamper-proof base64 HMAC token.
 */
export function signSessionToken(
  payload: Omit<SessionPayload, 'exp'>,
  expiresInSeconds = 7 * 24 * 60 * 60, // 7 days default
): string {
  const secret = getSecret();
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const fullPayload: SessionPayload = { ...payload, exp };

  const dataBase64 = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(dataBase64).digest('base64url');

  return `${dataBase64}.${signature}`;
}

/**
 * Verify HMAC token and return decoded SessionPayload if valid and unexpired.
 */
export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [dataBase64, signature] = parts;
    if (!dataBase64 || !signature) return null;

    const secret = getSecret();
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(dataBase64)
      .digest('base64url');

    // Constant-time signature comparison
    const sigA = Buffer.from(signature);
    const sigB = Buffer.from(expectedSignature);
    if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
      return null;
    }

    const payload: SessionPayload = JSON.parse(Buffer.from(dataBase64, 'base64url').toString('utf-8'));

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
