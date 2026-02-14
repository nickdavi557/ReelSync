import jwt from 'jsonwebtoken';
import { jwtVerify } from 'jose';
import type { AuthPayload } from '@/lib/types';

const SECRET = () => process.env.JWT_SECRET!;

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, SECRET(), { expiresIn: '7d' });
}

// For Edge runtime (middleware) — uses jose
export async function verifyTokenEdge(token: string): Promise<AuthPayload | null> {
  try {
    const secret = new TextEncoder().encode(SECRET());
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as AuthPayload;
  } catch {
    return null;
  }
}

// For Node runtime (API routes) — uses jsonwebtoken
export function verifyToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, SECRET()) as AuthPayload;
  } catch {
    return null;
  }
}
