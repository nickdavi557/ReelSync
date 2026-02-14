import { cookies } from 'next/headers';
import { verifyToken } from './jwt';
import { COOKIE_NAME } from '@/lib/constants';
import type { AuthPayload } from '@/lib/types';

export async function getAuthUser(): Promise<AuthPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}
