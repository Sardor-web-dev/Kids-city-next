import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

type AdminCheck =
  | { ok: true; user: { id: number; email: string | null } }
  | { ok: false; response: NextResponse };

/**
 * Проверяет, что запрос пришёл от админа.
 * Роль берём из базы, а не из токена: если админа разжаловали или заблокировали,
 * старый токен перестаёт давать доступ сразу.
 */
export async function requireAdmin(): Promise<AdminCheck> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true, isBlocked: true },
  });

  if (!user || user.role !== 'ADMIN' || user.isBlocked) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return { ok: true, user: { id: user.id, email: user.email } };
}
